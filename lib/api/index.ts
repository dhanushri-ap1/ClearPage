import type {
  Classroom,
  ClassroomDetail,
  ContentReview,
  DocumentItem,
  LearningProgress,
  Paginated,
  ProfileCreate,
  ProfileUpdate,
  Quiz,
  QuizAttempt,
  StudentAnalytics,
  StudentSummary,
  TeacherAnalytics,
  UserProfile,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export class ApiError extends Error {
  code: string;
  status: number;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class ApiClient {
  private token: string | null = null;

  constructor(token?: string) {
    if (token) {
      this.token = token;
    }
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    if (
      !(options.body instanceof FormData) &&
      !headers["Content-Type"] &&
      options.body
    ) {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 204) {
      return undefined as unknown as T;
    }

    const data = await response.json();

    if (!response.ok) {
      const err = data?.error || {};
      throw new ApiError(
        response.status,
        err.code || "UNKNOWN_ERROR",
        err.message || "An error occurred",
        err.details
      );
    }

    return data as T;
  }

  // --- Auth & Profile ---
  async createProfile(payload: ProfileCreate): Promise<UserProfile> {
    return this.request<UserProfile>("/auth/profile", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getMe(): Promise<UserProfile> {
    return this.request<UserProfile>("/auth/me");
  }

  async updateMe(payload: ProfileUpdate): Promise<UserProfile> {
    return this.request<UserProfile>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  // --- Documents ---
  async listDocuments(params?: {
    q?: string;
    file_type?: string;
    status?: string;
    page?: number;
    page_size?: number;
  }): Promise<Paginated<DocumentItem>> {
    const query = new URLSearchParams();
    if (params?.q) query.set("q", params.q);
    if (params?.file_type) query.set("file_type", params.file_type);
    if (params?.status) query.set("status", params.status);
    if (params?.page) query.set("page", params.page.toString());
    if (params?.page_size) query.set("page_size", params.page_size.toString());

    return this.request<Paginated<DocumentItem>>(
      `/documents?${query.toString()}`
    );
  }

  async getDocument(documentId: string): Promise<DocumentItem> {
    return this.request<DocumentItem>(`/documents/${documentId}`);
  }

  async createDocumentMetadata(payload: {
    title: string;
    original_filename: string;
    file_type: string;
    file_size: number;
  }): Promise<DocumentItem> {
    return this.request<DocumentItem>("/documents", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async uploadDocument(file: File, title?: string): Promise<DocumentItem> {
    const formData = new FormData();
    formData.append("file", file);
    if (title) formData.append("title", title);

    return this.request<DocumentItem>("/documents/upload", {
      method: "POST",
      body: formData,
    });
  }

  async updateDocument(
    documentId: string,
    payload: { title: string }
  ): Promise<DocumentItem> {
    return this.request<DocumentItem>(`/documents/${documentId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  async deleteDocument(documentId: string): Promise<void> {
    return this.request<void>(`/documents/${documentId}`, {
      method: "DELETE",
    });
  }

  // --- Classrooms ---
  async listClassrooms(): Promise<Classroom[]> {
    return this.request<Classroom[]>("/classrooms");
  }

  async createClassroom(payload: {
    name: string;
    description?: string;
  }): Promise<Classroom> {
    return this.request<Classroom>("/classrooms", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getClassroom(classroomId: string): Promise<ClassroomDetail> {
    return this.request<ClassroomDetail>(`/classrooms/${classroomId}`);
  }

  async updateClassroom(
    classroomId: string,
    payload: { name?: string; description?: string }
  ): Promise<Classroom> {
    return this.request<Classroom>(`/classrooms/${classroomId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  async deleteClassroom(classroomId: string): Promise<void> {
    return this.request<void>(`/classrooms/${classroomId}`, {
      method: "DELETE",
    });
  }

  async enrollStudent(
    classroomId: string,
    payload: { student_email?: string; student_id?: string }
  ): Promise<{ id: string; classroom_id: string; student_id: string; status: string }> {
    return this.request(`/classrooms/${classroomId}/students`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async removeStudent(classroomId: string, studentId: string): Promise<void> {
    return this.request<void>(
      `/classrooms/${classroomId}/students/${studentId}`,
      {
        method: "DELETE",
      }
    );
  }

  // --- Progress ---
  async recordProgress(payload: {
    document_id: string;
    topic: string;
    learning_mode: string;
    completion_percent: number;
    time_spent_seconds: number;
    completed: boolean;
  }): Promise<LearningProgress> {
    return this.request<LearningProgress>("/progress", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getMyProgress(): Promise<LearningProgress[]> {
    return this.request<LearningProgress[]>("/progress/me");
  }

  // --- Quizzes ---
  async listQuizzes(documentId: string): Promise<Quiz[]> {
    return this.request<Quiz[]>(`/quizzes?document_id=${documentId}`);
  }

  async getQuiz(quizId: string): Promise<Quiz> {
    return this.request<Quiz>(`/quizzes/${quizId}`);
  }

  async submitQuizAttempt(
    quizId: string,
    selectedAnswers: Record<string, number>
  ): Promise<QuizAttempt> {
    return this.request<QuizAttempt>(`/quizzes/${quizId}/attempts`, {
      method: "POST",
      body: JSON.stringify({ selected_answers: selectedAnswers }),
    });
  }

  async getMyQuizAttempts(): Promise<QuizAttempt[]> {
    return this.request<QuizAttempt[]>("/quizzes/attempts/me");
  }

  // --- Reviews ---
  async listReviews(status?: string): Promise<Paginated<ContentReview>> {
    const query = status ? `?status=${status}` : "";
    return this.request<Paginated<ContentReview>>(`/reviews${query}`);
  }

  async approveReview(
    reviewId: string,
    comments?: string
  ): Promise<ContentReview> {
    return this.request<ContentReview>(`/reviews/${reviewId}/approve`, {
      method: "POST",
      body: JSON.stringify({ teacher_comments: comments }),
    });
  }

  async rejectReview(
    reviewId: string,
    comments?: string
  ): Promise<ContentReview> {
    return this.request<ContentReview>(`/reviews/${reviewId}/reject`, {
      method: "POST",
      body: JSON.stringify({ teacher_comments: comments }),
    });
  }

  async requestRevision(
    reviewId: string,
    comments?: string
  ): Promise<ContentReview> {
    return this.request<ContentReview>(
      `/reviews/${reviewId}/request-revision`,
      {
        method: "POST",
        body: JSON.stringify({ teacher_comments: comments }),
      }
    );
  }

  // --- Analytics ---
  async getStudentAnalytics(): Promise<StudentAnalytics> {
    return this.request<StudentAnalytics>("/analytics/student");
  }

  async getTeacherAnalytics(): Promise<TeacherAnalytics> {
    return this.request<TeacherAnalytics>("/analytics/teacher");
  }

  // --- Phase 3 Intelligence ---
  async processDocument(documentId: string) {
    return this.request(`/intelligence/documents/${documentId}/process`, {
      method: "POST",
    });
  }

  async adaptDocument(
    documentId: string,
    payload: { mode: string; text?: string }
  ) {
    return this.request(`/intelligence/documents/${documentId}/adapt`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async askTutor(
    documentId: string,
    payload: { query: string; learning_mode?: string }
  ) {
    return this.request(`/intelligence/documents/${documentId}/tutor`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async createVideo(
    documentId: string,
    payload: { topic_title?: string; style?: string; duration?: string }
  ) {
    return this.request(`/intelligence/documents/${documentId}/video`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getVideo(videoId: string) {
    return this.request(`/intelligence/videos/${videoId}`);
  }
}

export const api = new ApiClient();

export type UserRole = "student" | "teacher";

export type LearningMode = "dyslexia" | "adhd" | "low_vision" | "original" | "combined";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar_url?: string | null;
  preferred_learning_mode?: LearningMode | null;
  reading_font: string;
  high_contrast: boolean;
  read_aloud_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfileCreate {
  name: string;
  role: UserRole;
  avatar_url?: string | null;
}

export interface ProfileUpdate {
  name?: string;
  avatar_url?: string | null;
  preferred_learning_mode?: LearningMode | null;
  reading_font?: string;
  high_contrast?: boolean;
  read_aloud_enabled?: boolean;
}

export interface DocumentItem {
  id: string;
  owner_id: string;
  title: string;
  original_filename: string;
  file_type: "pdf" | "png" | "jpg" | "jpeg";
  file_size: number;
  storage_path?: string | null;
  processing_status: "uploaded" | "processing" | "completed" | "failed";
  created_at: string;
  updated_at: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  page_size: number;
  total: number;
}

export interface Classroom {
  id: string;
  teacher_id: string;
  name: string;
  description?: string | null;
  student_count: number;
  created_at: string;
  updated_at: string;
}

export interface ClassroomDetail extends Classroom {
  students: StudentSummary[];
}

export interface StudentSummary {
  id: string;
  name: string;
  email: string;
  avatar_url?: string | null;
  quiz_average?: number | null;
}

export interface LearningProgress {
  id: string;
  student_id: string;
  document_id: string;
  topic: string;
  learning_mode: LearningMode;
  completion_percent: number;
  time_spent_seconds: number;
  completed: boolean;
  last_accessed_at: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
}

export interface Quiz {
  id: string;
  document_id: string;
  created_by_id: string;
  title: string;
  description?: string | null;
  difficulty: "easy" | "medium" | "hard";
  questions: QuizQuestion[];
  created_at: string;
  updated_at: string;
}

export interface QuizAttemptResult {
  question_id: string;
  correct: boolean;
  correct_option_index: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  selected_answers: Record<string, number>;
  score_percent: number;
  correct_count: number;
  total_questions: number;
  created_at: string;
  results?: QuizAttemptResult[];
}

export interface ContentReview {
  id: string;
  document_id: string;
  student_id: string;
  teacher_id?: string | null;
  original_passage: string;
  adapted_passage?: string | null;
  learning_mode: LearningMode;
  source_page_ref?: string | null;
  verification_status: "not_checked" | "passed" | "failed";
  review_status: "pending" | "approved" | "rejected" | "needs_revision";
  teacher_comments?: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentAnalytics {
  total_documents: number;
  topics_completed: number;
  study_time_seconds: number;
  quiz_average_percent?: number | null;
  quiz_attempt_count: number;
  weekly_activity: Array<{ date: string; study_time_seconds: number }>;
  recent_activity: Array<{ id: string; type: string; title: string; timestamp: string }>;
}

export interface TeacherAnalytics {
  classroom_count: number;
  enrolled_student_count: number;
  pending_reviews: number;
  average_quiz_percent?: number | null;
  students_requiring_attention: Array<{ id: string; name: string; email: string; reason: string }>;
  class_progress: Array<{ id: string; name: string; student_count: number; average_completion: number }>;
}

// Phase 3 Intelligence Types
export interface ProcessDocumentResponse {
  document_id: string;
  title: string;
  total_pages: number;
  total_blocks: number;
  total_chunks: number;
  figures_found: number;
  status: string;
}

export interface GroundedCitation {
  document_id: string;
  page_number: number;
  heading_path: string;
  passage: string;
}

export interface TutorAnswer {
  answer: string;
  citations: GroundedCitation[];
  is_grounded: boolean;
  suggested_follow_ups: string[];
}

export interface GlossaryItem {
  term: string;
  definition: string;
  example: string;
}

export interface DyslexiaExperience {
  adapted_text: string;
  bullet_summary: string[];
  glossary: GlossaryItem[];
  reading_ruler_enabled: boolean;
  font_family: string;
}

export interface ADHDChunk {
  chunk_index: number;
  target_goal: string;
  core_concept: string;
  explanation: string;
  concrete_example: string;
  estimated_minutes: number;
  checkpoint: {
    question: string;
    options: string[];
    correct_option_index: number;
    explanation: string;
  };
}

export interface ADHDExperience {
  total_chunks: number;
  chunks: ADHDChunk[];
  focus_timer_seconds: number;
  timer_preset_options?: number[];
  body_doubling_enabled?: boolean;
  brain_dump_enabled?: boolean;
  visual_map_enabled?: boolean;
  memory_revival_enabled?: boolean;
  boredom_game_enabled?: boolean;
  explanation_styles_available?: string[];
  hyperfocus_mode_available?: boolean;
  teach_it_back_enabled?: boolean;
}

export interface LowVisionExperience {
  verbalized_text: string;
  contrast_theme: string;
  scalable_font_size: string;
  audio_read_aloud_ready: boolean;
}

export interface FaithfulnessReport {
  score: number;
  passed: boolean;
  claims: Array<{
    claim: string;
    status: "SUPPORTED" | "CONTRADICTED" | "INSUFFICIENT_EVIDENCE";
    explanation: string;
  }>;
  regeneration_suggested: boolean;
}

export interface AdaptiveResult {
  original_text: string;
  mode: string;
  dyslexia?: DyslexiaExperience | null;
  adhd?: ADHDExperience | null;
  low_vision?: LowVisionExperience | null;
  faithfulness: FaithfulnessReport;
}

export interface VideoScene {
  scene_number: number;
  title: string;
  narration_script: string;
  on_screen_bullets: string[];
  svg_illustration: string;
  duration_seconds: number;
}

export interface VideoProject {
  video_id: string;
  document_id: string;
  title: string;
  style: string;
  target_duration: string;
  scenes: VideoScene[];
  total_duration_seconds: number;
  status: string;
  transcript: string;
  player_url: string;
}

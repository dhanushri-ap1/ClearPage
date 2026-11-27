import pytest
from httpx import AsyncClient

from app.core.dependencies import get_current_student, get_current_teacher, get_current_user
from app.main import app


@pytest.mark.asyncio
async def test_classroom_crud_and_enrollment(client: AsyncClient, make_teacher, make_student):
    teacher = await make_teacher()
    student = await make_student()

    app.dependency_overrides[get_current_user] = lambda: teacher
    app.dependency_overrides[get_current_teacher] = lambda: teacher

    # 1. Create classroom
    resp = await client.post(
        "/api/v1/classrooms",
        json={"name": "Year 8 · Biology", "description": "Photosynthesis and cells"},
    )
    assert resp.status_code == 201
    classroom_data = resp.json()
    classroom_id = classroom_data["id"]
    assert classroom_data["name"] == "Year 8 · Biology"
    assert classroom_data["student_count"] == 0

    # 2. List classrooms for teacher
    list_resp = await client.get("/api/v1/classrooms")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) >= 1

    # 3. Enroll student by email
    enroll_resp = await client.post(
        f"/api/v1/classrooms/{classroom_id}/students",
        json={"student_email": student.email},
    )
    assert enroll_resp.status_code == 201
    assert enroll_resp.json()["student_id"] == str(student.id)

    # 4. List students in class
    students_resp = await client.get(f"/api/v1/classrooms/{classroom_id}/students")
    assert students_resp.status_code == 200
    students_list = students_resp.json()
    assert len(students_list) == 1
    assert students_list[0]["email"] == student.email

    # 5. Student view: student lists classrooms
    app.dependency_overrides[get_current_user] = lambda: student
    app.dependency_overrides[get_current_student] = lambda: student

    student_classes_resp = await client.get("/api/v1/classrooms")
    assert student_classes_resp.status_code == 200
    assert len(student_classes_resp.json()) == 1

    # 6. Teacher removes student
    app.dependency_overrides[get_current_user] = lambda: teacher
    del app.dependency_overrides[get_current_student]

    del_resp = await client.delete(f"/api/v1/classrooms/{classroom_id}/students/{student.id}")
    assert del_resp.status_code == 204

import datetime

from django.test import TestCase
from django.urls import reverse

from .models import (
    AttendanceRecord,
    Course,
    Feedback,
    Grade,
    LeaveRequest,
    StudentProfile,
    Subject,
    User,
)


class CampusTestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.admin = User.objects.create_user(
            "boss", password="pw", role=User.Role.ADMIN
        )
        cls.teacher = User.objects.create_user(
            "teach", password="pw", role=User.Role.TEACHER
        )
        cls.other_teacher = User.objects.create_user(
            "other", password="pw", role=User.Role.TEACHER
        )
        cls.course = Course.objects.create(name="CS")
        cls.python = Subject.objects.create(
            name="Python", course=cls.course, teacher=cls.teacher, credits=4
        )
        cls.sql = Subject.objects.create(
            name="SQL", course=cls.course, teacher=cls.other_teacher, credits=2
        )
        cls.student_user = User.objects.create_user(
            "stu", password="pw", role=User.Role.STUDENT
        )
        cls.student = StudentProfile.objects.create(
            user=cls.student_user, course=cls.course
        )


class ModelTests(CampusTestCase):
    def test_superuser_is_always_admin(self):
        user = User.objects.create_superuser("root", password="pw")
        self.assertEqual(user.role, User.Role.ADMIN)

    def test_letter_grades(self):
        for score, letter, points in [
            (100, "A", 4),
            (90, "A", 4),
            (89, "B", 3),
            (70, "C", 2),
            (60, "D", 1),
            (59, "F", 0),
            (0, "F", 0),
        ]:
            grade = Grade(score=score)
            self.assertEqual((grade.letter, grade.points), (letter, points), score)

    def test_gpa_is_weighted_by_credits(self):
        self.assertIsNone(self.student.gpa())
        Grade.objects.create(
            subject=self.python, student=self.student, score=95
        )  # A, 4 credits
        Grade.objects.create(
            subject=self.sql, student=self.student, score=75
        )  # C, 2 credits
        # (4.0 * 4 + 2.0 * 2) / 6 = 3.33
        self.assertEqual(self.student.gpa(), 3.33)

    def test_attendance_summary_flags_low_subjects(self):
        day = datetime.date(2026, 1, 1)
        for n in range(4):
            AttendanceRecord.objects.create(
                subject=self.python,
                student=self.student,
                date=day + datetime.timedelta(n),
                present=n < 3,
            )
        AttendanceRecord.objects.create(
            subject=self.sql, student=self.student, date=day, present=False
        )
        rows = {row["subject"]: row for row in self.student.attendance_summary()}
        self.assertEqual(
            (rows[self.python]["percent"], rows[self.python]["low"]), (75, False)
        )
        self.assertEqual((rows[self.sql]["percent"], rows[self.sql]["low"]), (0, True))

    def test_no_attendance_is_not_flagged(self):
        rows = self.student.attendance_summary()
        self.assertTrue(all(row["percent"] is None and not row["low"] for row in rows))


class AccessTests(CampusTestCase):
    def test_login_required(self):
        response = self.client.get(reverse("dashboard"))
        self.assertRedirects(response, f"{reverse('login')}?next=/")

    def test_each_role_gets_its_own_dashboard(self):
        for user, text in [
            (self.admin, "Admin dashboard"),
            (self.teacher, "Your subjects"),
            (self.student_user, "GPA"),
        ]:
            self.client.force_login(user)
            self.assertContains(self.client.get(reverse("dashboard")), text)

    def test_students_and_teachers_cannot_open_admin_pages(self):
        for user in (self.teacher, self.student_user):
            self.client.force_login(user)
            for name in ("people", "courses", "review_leave", "review_feedback"):
                self.assertEqual(
                    self.client.get(reverse(name)).status_code, 403, (user, name)
                )

    def test_teacher_cannot_mark_another_teachers_subject(self):
        self.client.force_login(self.teacher)
        self.assertEqual(
            self.client.get(reverse("take_attendance", args=[self.sql.pk])).status_code,
            404,
        )
        self.assertEqual(
            self.client.get(reverse("enter_grades", args=[self.sql.pk])).status_code,
            404,
        )

    def test_every_page_loads_for_its_role(self):
        pages = {
            self.admin: [
                "dashboard",
                "people",
                "courses",
                "review_leave",
                "review_feedback",
            ],
            self.teacher: ["dashboard", "my_leave", "my_feedback"],
            self.student_user: ["dashboard", "my_leave", "my_feedback"],
        }
        for user, names in pages.items():
            self.client.force_login(user)
            for name in names:
                self.assertEqual(
                    self.client.get(reverse(name)).status_code, 200, (user, name)
                )
        self.client.force_login(self.teacher)
        self.assertEqual(
            self.client.get(
                reverse("take_attendance", args=[self.python.pk])
            ).status_code,
            200,
        )
        self.assertEqual(
            self.client.get(reverse("enter_grades", args=[self.python.pk])).status_code,
            200,
        )


class AdminFlowTests(CampusTestCase):
    def setUp(self):
        self.client.force_login(self.admin)

    def test_add_student_creates_profile(self):
        response = self.client.post(
            reverse("people"),
            {
                "add_student": "",
                "s-username": "newkid",
                "s-first_name": "New",
                "s-last_name": "Kid",
                "s-email": "new@example.edu",
                "s-password1": "a-Long-pass-123",
                "s-password2": "a-Long-pass-123",
                "s-course": self.course.pk,
                "s-date_of_birth": "2005-04-01",
                "s-phone": "555-0100",
            },
        )
        self.assertRedirects(response, reverse("people"))
        profile = StudentProfile.objects.get(user__username="newkid")
        self.assertEqual(profile.user.role, User.Role.STUDENT)
        self.assertEqual(profile.date_of_birth, datetime.date(2005, 4, 1))
        self.assertTrue(
            self.client.login(username="newkid", password="a-Long-pass-123")
        )

    def test_add_teacher(self):
        self.client.post(
            reverse("people"),
            {
                "add_teacher": "",
                "t-username": "newt",
                "t-password1": "a-Long-pass-123",
                "t-password2": "a-Long-pass-123",
            },
        )
        self.assertEqual(User.objects.get(username="newt").role, User.Role.TEACHER)

    def test_add_subject_with_credits(self):
        self.client.post(
            reverse("courses"),
            {
                "add_subject": "",
                "s-name": "Math",
                "s-course": self.course.pk,
                "s-teacher": self.teacher.pk,
                "s-credits": 5,
            },
        )
        self.assertEqual(Subject.objects.get(name="Math").credits, 5)

    def test_credits_must_be_1_to_5(self):
        response = self.client.post(
            reverse("courses"),
            {
                "add_subject": "",
                "s-name": "Math",
                "s-course": self.course.pk,
                "s-credits": 9,
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Subject.objects.filter(name="Math").exists())

    def test_approve_leave(self):
        leave = LeaveRequest.objects.create(
            user=self.student_user,
            start_date="2026-01-01",
            end_date="2026-01-02",
            reason="Sick",
        )
        self.client.post(
            reverse("review_leave"), {"leave_id": leave.pk, "decision": "approved"}
        )
        leave.refresh_from_db()
        self.assertEqual(leave.status, LeaveRequest.Status.APPROVED)

    def test_reply_to_feedback(self):
        item = Feedback.objects.create(
            user=self.student_user, message="More labs please"
        )
        self.client.post(
            reverse("reply_feedback", args=[item.pk]),
            {f"{item.pk}-reply": "Added one on Fridays."},
        )
        item.refresh_from_db()
        self.assertEqual(item.reply, "Added one on Fridays.")

    def test_grade_report_shows_average(self):
        Grade.objects.create(subject=self.python, student=self.student, score=80)
        response = self.client.get(reverse("dashboard"))
        self.assertContains(response, "80.0")


class TeacherFlowTests(CampusTestCase):
    def setUp(self):
        self.client.force_login(self.teacher)

    def test_take_attendance_and_update_it(self):
        url = reverse("take_attendance", args=[self.python.pk])
        self.client.post(url, {"date": "2026-02-02", "present": [self.student.pk]})
        self.client.post(url, {"date": "2026-02-02"})  # nobody ticked: student absent
        record = AttendanceRecord.objects.get(
            subject=self.python, student=self.student, date="2026-02-02"
        )
        self.assertFalse(record.present)
        self.assertEqual(AttendanceRecord.objects.count(), 1)

    def test_enter_grades(self):
        url = reverse("enter_grades", args=[self.python.pk])
        self.client.post(url, {f"score_{self.student.pk}": "88"})
        self.assertEqual(
            Grade.objects.get(subject=self.python, student=self.student).score, 88
        )

    def test_bad_grade_is_rejected(self):
        url = reverse("enter_grades", args=[self.python.pk])
        for bad in ("101", "-5", "abc"):
            response = self.client.post(url, {f"score_{self.student.pk}": bad})
            self.assertContains(response, "Enter a whole number from 0 to 100.")
        self.assertFalse(Grade.objects.exists())

    def test_at_risk_list_only_shows_own_subjects(self):
        AttendanceRecord.objects.create(
            subject=self.sql, student=self.student, date="2026-01-01", present=False
        )
        response = self.client.get(reverse("dashboard"))
        self.assertContains(response, "No one is below 75%")
        AttendanceRecord.objects.create(
            subject=self.python, student=self.student, date="2026-01-01", present=False
        )
        response = self.client.get(reverse("dashboard"))
        self.assertContains(response, "0% (0 of 1)")


class StudentFlowTests(CampusTestCase):
    def setUp(self):
        self.client.force_login(self.student_user)

    def test_low_attendance_alert(self):
        response = self.client.get(reverse("dashboard"))
        self.assertNotContains(response, "Your attendance is low")
        AttendanceRecord.objects.create(
            subject=self.python, student=self.student, date="2026-01-01", present=False
        )
        response = self.client.get(reverse("dashboard"))
        self.assertContains(response, "Your attendance is low")
        self.assertContains(response, 'role="alert"')

    def test_leave_end_before_start_is_rejected(self):
        response = self.client.post(
            reverse("my_leave"),
            {"start_date": "2026-03-05", "end_date": "2026-03-01", "reason": "Trip"},
        )
        self.assertContains(
            response, "The end date can&#x27;t be before the start date."
        )
        self.assertFalse(LeaveRequest.objects.exists())

    def test_request_leave_and_send_feedback(self):
        self.client.post(
            reverse("my_leave"),
            {"start_date": "2026-03-01", "end_date": "2026-03-02", "reason": "Trip"},
        )
        self.client.post(reverse("my_feedback"), {"message": "Great class"})
        self.assertEqual(
            self.student_user.leave_requests.get().status, LeaveRequest.Status.PENDING
        )
        self.assertEqual(self.student_user.feedback.get().message, "Great class")

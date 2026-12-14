from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class User(AbstractUser):
    """One login table for everyone; the role decides which dashboard they see."""

    class Role(models.TextChoices):
        ADMIN = "admin", "Admin"
        TEACHER = "teacher", "Teacher"
        STUDENT = "student", "Student"

    role = models.CharField(max_length=10, choices=Role.choices, default=Role.STUDENT)

    def save(self, *args, **kwargs):
        # Anyone made with `createsuperuser` should land on the admin dashboard.
        if self.is_superuser:
            self.role = self.Role.ADMIN
        super().save(*args, **kwargs)

    def __str__(self):
        return self.get_full_name() or self.username


class Course(models.Model):
    """A program of study, such as Computer Science."""

    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Subject(models.Model):
    """A class within a course, taught by one teacher."""

    name = models.CharField(max_length=100)
    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="subjects"
    )
    teacher = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="subjects_taught",
        limit_choices_to={"role": User.Role.TEACHER},
    )
    credits = models.PositiveSmallIntegerField(
        default=3, validators=[MinValueValidator(1), MaxValueValidator(5)]
    )

    class Meta:
        unique_together = ("name", "course")

    def __str__(self):
        return f"{self.name} ({self.course})"


class StudentProfile(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="student_profile",
        limit_choices_to={"role": User.Role.STUDENT},
    )
    course = models.ForeignKey(
        Course, on_delete=models.PROTECT, related_name="students"
    )
    date_of_birth = models.DateField(null=True, blank=True)
    phone = models.CharField(max_length=20, blank=True)

    def __str__(self):
        return str(self.user)

    def attendance_summary(self):
        """Attendance for each subject in the student's course, with a flag when it is low."""
        rows = []
        for subject in self.course.subjects.all():
            records = self.attendance.filter(subject=subject)
            total = records.count()
            present = records.filter(present=True).count()
            percent = round(present * 100 / total) if total else None
            rows.append(
                {
                    "subject": subject,
                    "present": present,
                    "total": total,
                    "percent": percent,
                    "low": percent is not None
                    and percent < settings.ATTENDANCE_WARNING_PERCENT,
                }
            )
        return rows

    def gpa(self):
        """Credit-weighted grade points on a 4.0 scale, or None before any grades exist."""
        grades = list(self.grades.select_related("subject"))
        credits = sum(g.subject.credits for g in grades)
        if not credits:
            return None
        return round(sum(g.points * g.subject.credits for g in grades) / credits, 2)


class AttendanceRecord(models.Model):
    """Whether one student was present for one subject on one day."""

    subject = models.ForeignKey(
        Subject, on_delete=models.CASCADE, related_name="attendance"
    )
    student = models.ForeignKey(
        StudentProfile, on_delete=models.CASCADE, related_name="attendance"
    )
    date = models.DateField()
    present = models.BooleanField(default=True)

    class Meta:
        unique_together = ("subject", "student", "date")
        ordering = ("-date",)


class Grade(models.Model):
    """A student's final score in a subject, out of 100."""

    subject = models.ForeignKey(
        Subject, on_delete=models.CASCADE, related_name="grades"
    )
    student = models.ForeignKey(
        StudentProfile, on_delete=models.CASCADE, related_name="grades"
    )
    score = models.PositiveSmallIntegerField(validators=[MaxValueValidator(100)])

    class Meta:
        unique_together = ("subject", "student")

    # Lowest score for each letter, highest first, on the common US 4.0 scale.
    SCALE = (
        (90, "A", 4.0),
        (80, "B", 3.0),
        (70, "C", 2.0),
        (60, "D", 1.0),
        (0, "F", 0.0),
    )

    def _band(self):
        return next(band for band in self.SCALE if self.score >= band[0])

    @property
    def letter(self):
        return self._band()[1]

    @property
    def points(self):
        return self._band()[2]


class LeaveRequest(models.Model):
    """Time off asked for by a teacher or student, decided by an admin."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        APPROVED = "approved", "Approved"
        DENIED = "denied", "Denied"

    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="leave_requests"
    )
    start_date = models.DateField()
    end_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.PENDING
    )
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created",)


class Feedback(models.Model):
    """A message from a teacher or student, which an admin can reply to."""

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="feedback")
    message = models.TextField()
    reply = models.TextField(blank=True)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created",)

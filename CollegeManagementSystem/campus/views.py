import datetime
from functools import wraps

from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied
from django.db import transaction
from django.db.models import Avg, Count
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.http import require_POST

from .forms import (
    CourseForm,
    FeedbackForm,
    LeaveRequestForm,
    ReplyForm,
    StudentForm,
    SubjectForm,
    TeacherForm,
)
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

Role = User.Role


def role_required(*roles):
    """Only let logged-in users with one of these roles see the page."""

    def decorator(view):
        @wraps(view)
        @login_required
        def wrapped(request, *args, **kwargs):
            if request.user.role not in roles:
                raise PermissionDenied
            return view(request, *args, **kwargs)

        return wrapped

    return decorator


def at_risk_students(students):
    """(student, subject row) pairs where attendance is below the warning line."""
    flagged = []
    for student in students.select_related("user", "course"):
        for row in student.attendance_summary():
            if row["low"]:
                flagged.append((student, row))
    return flagged


@login_required
def dashboard(request):
    if request.user.role == Role.ADMIN:
        return admin_dashboard(request)
    if request.user.role == Role.TEACHER:
        return teacher_dashboard(request)
    return student_dashboard(request)


# ── Admin ────────────────────────────────────────────────────────────────────


@role_required(Role.ADMIN)
def admin_dashboard(request):
    return render(
        request,
        "campus/admin_dashboard.html",
        {
            "teacher_count": User.objects.filter(role=Role.TEACHER).count(),
            "student_count": StudentProfile.objects.count(),
            "course_count": Course.objects.count(),
            "subject_count": Subject.objects.count(),
            "pending_leave": LeaveRequest.objects.filter(
                status=LeaveRequest.Status.PENDING
            ).count(),
            "open_feedback": Feedback.objects.filter(reply="").count(),
            "at_risk": at_risk_students(StudentProfile.objects.all()),
            "subject_report": Subject.objects.select_related("course", "teacher")
            .annotate(average=Avg("grades__score"), graded=Count("grades"))
            .order_by("course__name", "name"),
        },
    )


@role_required(Role.ADMIN)
def people(request):
    teacher_form, student_form = TeacherForm(prefix="t"), StudentForm(prefix="s")
    if request.method == "POST":
        if "add_teacher" in request.POST:
            teacher_form = TeacherForm(request.POST, prefix="t")
            if teacher_form.is_valid():
                user = teacher_form.save()
                messages.success(request, f"Added teacher {user}.")
                return redirect("people")
        elif "add_student" in request.POST:
            student_form = StudentForm(request.POST, prefix="s")
            if student_form.is_valid():
                with transaction.atomic():
                    user = student_form.save()
                    data = student_form.cleaned_data
                    StudentProfile.objects.create(
                        user=user,
                        course=data["course"],
                        date_of_birth=data["date_of_birth"],
                        phone=data["phone"],
                    )
                messages.success(request, f"Added student {user}.")
                return redirect("people")
    return render(
        request,
        "campus/people.html",
        {
            "teachers": User.objects.filter(role=Role.TEACHER).order_by("last_name"),
            "students": StudentProfile.objects.select_related(
                "user", "course"
            ).order_by("user__last_name"),
            "teacher_form": teacher_form,
            "student_form": student_form,
        },
    )


@role_required(Role.ADMIN)
def courses(request):
    course_form, subject_form = CourseForm(prefix="c"), SubjectForm(prefix="s")
    if request.method == "POST":
        if "add_course" in request.POST:
            course_form = CourseForm(request.POST, prefix="c")
            if course_form.is_valid():
                messages.success(request, f"Added course {course_form.save()}.")
                return redirect("courses")
        elif "add_subject" in request.POST:
            subject_form = SubjectForm(request.POST, prefix="s")
            if subject_form.is_valid():
                messages.success(request, f"Added subject {subject_form.save()}.")
                return redirect("courses")
    return render(
        request,
        "campus/courses.html",
        {
            "courses": Course.objects.prefetch_related("subjects__teacher").order_by(
                "name"
            ),
            "course_form": course_form,
            "subject_form": subject_form,
        },
    )


@role_required(Role.ADMIN)
def review_leave(request):
    if request.method == "POST":
        leave = get_object_or_404(LeaveRequest, pk=request.POST.get("leave_id"))
        decision = request.POST.get("decision")
        if decision in (LeaveRequest.Status.APPROVED, LeaveRequest.Status.DENIED):
            leave.status = decision
            leave.save(update_fields=["status"])
            messages.success(
                request, f"Leave for {leave.user} {leave.get_status_display().lower()}."
            )
        return redirect("review_leave")
    return render(
        request,
        "campus/review_leave.html",
        {"requests": LeaveRequest.objects.select_related("user")},
    )


@role_required(Role.ADMIN)
def review_feedback(request):
    return render(
        request,
        "campus/review_feedback.html",
        {
            "items": [
                (item, ReplyForm(instance=item, prefix=str(item.pk)))
                for item in Feedback.objects.select_related("user")
            ]
        },
    )


@require_POST
@role_required(Role.ADMIN)
def reply_feedback(request, pk):
    item = get_object_or_404(Feedback, pk=pk)
    form = ReplyForm(request.POST, instance=item, prefix=str(item.pk))
    if form.is_valid():
        form.save()
        messages.success(request, f"Reply sent to {item.user}.")
    return redirect("review_feedback")


# ── Teacher ──────────────────────────────────────────────────────────────────


@role_required(Role.TEACHER)
def teacher_dashboard(request):
    subjects = request.user.subjects_taught.select_related("course")
    students = StudentProfile.objects.filter(course__subjects__in=subjects).distinct()
    teacher_subjects = set(subjects)
    at_risk = [
        (s, row)
        for s, row in at_risk_students(students)
        if row["subject"] in teacher_subjects
    ]
    return render(
        request,
        "campus/teacher_dashboard.html",
        {"subjects": subjects, "at_risk": at_risk},
    )


def _teacher_subject(request, pk):
    """The subject, but only if the logged-in teacher teaches it."""
    return get_object_or_404(Subject, pk=pk, teacher=request.user)


@role_required(Role.TEACHER)
def take_attendance(request, pk):
    subject = _teacher_subject(request, pk)
    students = subject.course.students.select_related("user").order_by(
        "user__last_name"
    )
    try:
        day = datetime.date.fromisoformat(
            request.POST.get("date") or request.GET.get("date") or ""
        )
    except ValueError:
        day = timezone.localdate()

    if request.method == "POST":
        present_ids = set(request.POST.getlist("present"))
        with transaction.atomic():
            for student in students:
                AttendanceRecord.objects.update_or_create(
                    subject=subject,
                    student=student,
                    date=day,
                    defaults={"present": str(student.pk) in present_ids},
                )
        messages.success(
            request,
            f"Saved attendance for {subject.name} on {day:%B} {day.day}, {day.year}.",
        )
        return redirect(f"{request.path}?date={day.isoformat()}")

    saved = dict(
        AttendanceRecord.objects.filter(subject=subject, date=day).values_list(
            "student_id", "present"
        )
    )
    rows = [(student, saved.get(student.pk, True)) for student in students]
    return render(
        request,
        "campus/take_attendance.html",
        {"subject": subject, "day": day, "rows": rows, "already_taken": bool(saved)},
    )


@role_required(Role.TEACHER)
def enter_grades(request, pk):
    subject = _teacher_subject(request, pk)
    students = subject.course.students.select_related("user").order_by(
        "user__last_name"
    )
    errors = {}

    if request.method == "POST":
        scores = {}
        for student in students:
            raw = request.POST.get(f"score_{student.pk}", "").strip()
            if raw == "":
                continue
            if not raw.isdigit() or int(raw) > 100:
                errors[student.pk] = "Enter a whole number from 0 to 100."
            else:
                scores[student] = int(raw)
        if not errors:
            with transaction.atomic():
                for student, score in scores.items():
                    Grade.objects.update_or_create(
                        subject=subject, student=student, defaults={"score": score}
                    )
            messages.success(request, f"Saved grades for {subject.name}.")
            return redirect("enter_grades", pk=subject.pk)

    saved = dict(
        Grade.objects.filter(subject=subject).values_list("student_id", "score")
    )
    rows = [
        (
            student,
            request.POST.get(f"score_{student.pk}", saved.get(student.pk, "")),
            errors.get(student.pk),
        )
        for student in students
    ]
    return render(
        request, "campus/enter_grades.html", {"subject": subject, "rows": rows}
    )


# ── Student ──────────────────────────────────────────────────────────────────


@role_required(Role.STUDENT)
def student_dashboard(request):
    profile = get_object_or_404(StudentProfile, user=request.user)
    attendance = profile.attendance_summary()
    return render(
        request,
        "campus/student_dashboard.html",
        {
            "profile": profile,
            "attendance": attendance,
            "low_subjects": [row for row in attendance if row["low"]],
            "grades": profile.grades.select_related("subject").order_by(
                "subject__name"
            ),
            "gpa": profile.gpa(),
        },
    )


# ── Shared by teachers and students ──────────────────────────────────────────


@role_required(Role.TEACHER, Role.STUDENT)
def my_leave(request):
    form = LeaveRequestForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        leave = form.save(commit=False)
        leave.user = request.user
        leave.save()
        messages.success(request, "Leave request sent.")
        return redirect("my_leave")
    return render(
        request,
        "campus/my_leave.html",
        {"form": form, "requests": request.user.leave_requests.all()},
    )


@role_required(Role.TEACHER, Role.STUDENT)
def my_feedback(request):
    form = FeedbackForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        item = form.save(commit=False)
        item.user = request.user
        item.save()
        messages.success(request, "Feedback sent.")
        return redirect("my_feedback")
    return render(
        request,
        "campus/my_feedback.html",
        {"form": form, "items": request.user.feedback.all()},
    )

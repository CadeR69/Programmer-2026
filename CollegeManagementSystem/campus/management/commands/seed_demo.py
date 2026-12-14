"""Fill an empty database with sample people, classes, attendance and grades."""

import datetime
import random

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from campus.models import AttendanceRecord, Course, Grade, StudentProfile, Subject, User

PASSWORD = "demo-pass-123"


class Command(BaseCommand):
    help = "Create demo accounts and data. Every demo account uses the password demo-pass-123."

    @transaction.atomic
    def handle(self, *args, **options):
        if User.objects.filter(username="admin").exists():
            raise CommandError(
                "Demo data already exists. Delete db.sqlite3 and run migrate to start fresh."
            )

        rng = random.Random(2026)  # same "random" data every run

        def make(username, first, last, role):
            return User.objects.create_user(
                username,
                f"{username}@example.edu",
                PASSWORD,
                first_name=first,
                last_name=last,
                role=role,
            )

        make("admin", "Avery", "Admin", User.Role.ADMIN)
        rivera = make("mrivera", "Maya", "Rivera", User.Role.TEACHER)
        chen = make("dchen", "David", "Chen", User.Role.TEACHER)

        cs = Course.objects.create(name="Computer Science")
        design = Course.objects.create(name="Graphic Design")
        subjects = [
            Subject.objects.create(
                name="Intro to Python", course=cs, teacher=rivera, credits=4
            ),
            Subject.objects.create(
                name="Databases", course=cs, teacher=chen, credits=3
            ),
            Subject.objects.create(
                name="Typography", course=design, teacher=chen, credits=3
            ),
            Subject.objects.create(
                name="Web Accessibility", course=design, teacher=rivera, credits=2
            ),
        ]

        people = [
            ("jsmith", "Jordan", "Smith", cs, 0.95),
            (
                "apatel",
                "Aisha",
                "Patel",
                cs,
                0.65,
            ),  # will be flagged for low attendance
            ("lnguyen", "Liam", "Nguyen", design, 0.9),
            ("sgarcia", "Sofia", "Garcia", design, 0.7),  # will be flagged too
        ]
        today = timezone.localdate()
        days = [today - datetime.timedelta(days=n) for n in range(1, 21)]
        for username, first, last, course, show_rate in people:
            user = make(username, first, last, User.Role.STUDENT)
            student = StudentProfile.objects.create(user=user, course=course)
            for subject in course.subjects.all():
                for day in days:
                    AttendanceRecord.objects.create(
                        subject=subject,
                        student=student,
                        date=day,
                        present=rng.random() < show_rate,
                    )
                Grade.objects.create(
                    subject=subject, student=student, score=rng.randint(58, 99)
                )

        self.stdout.write(
            self.style.SUCCESS(
                f"Demo data ready for {len(subjects)} subjects. Log in as admin, mrivera or jsmith "
                f"with the password {PASSWORD}."
            )
        )

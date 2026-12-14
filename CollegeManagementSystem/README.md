# Campus: a college management system

A Django web app for running a small college. There are three kinds of accounts, and each one sees its own dashboard.

| Role    | What they can do |
| ------- | ---------------- |
| Admin   | Add teachers and students, create courses and subjects (with credits), approve or deny leave, reply to feedback, see who has low attendance, and read a grade report for every subject. |
| Teacher | Take attendance for any date, enter grades out of 100, see which of their students are below 75% attendance, ask for leave and send feedback. |
| Student | See attendance per subject with a warning when it drops below 75%, see grades with letters and a credit-weighted GPA, ask for leave and send feedback. |

The design aims to work for everyone: a skip link, visible keyboard focus, labelled form fields, table headers, colors that meet WCAG AA contrast, and a layout that works on a phone. An axe-core scan of every page found no issues.

## Run it

You need Python 3.12 or newer.

```bash
cd CollegeManagementSystem
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo        # optional sample data
python manage.py runserver
```

Open http://127.0.0.1:8000. With the sample data, log in as `admin`, `mrivera` (a teacher) or `apatel` (a student with low attendance). Every demo account uses the password `demo-pass-123`.

To start with an empty college instead, skip `seed_demo` and run `python manage.py createsuperuser`. A superuser is always an admin.

## Run the tests

```bash
python manage.py test campus
```

## How it works

* `campus/models.py` holds the data: users with a role, courses, subjects, student records, attendance, grades, leave requests and feedback.
* `campus/views.py` has one section per role. `role_required` stops anyone opening a page meant for another role, and teachers can only mark their own subjects.
* Grades use the common US scale: A is 90 and up (4.0 points), B is 80 and up (3.0), C is 70 and up (2.0), D is 60 and up (1.0), and anything lower is F. The GPA weights each subject by its credits.
* The 75% attendance warning line is `ATTENDANCE_WARNING_PERCENT` in `college/settings.py`.
* To edit or delete records, use the built-in Django admin at `/django-admin/`.

Before putting this online, set the `DJANGO_SECRET_KEY` environment variable, set `DJANGO_DEBUG=0`, and list your domain in `DJANGO_ALLOWED_HOSTS`.

## Credits

This app is my own build, inspired by two write-ups:

* [College Management System using Django – Python Project](https://www.geeksforgeeks.org/python/college-management-system-using-django-python-project/) on GeeksforGeeks, for the three roles, attendance, results, leave and feedback.
* [College Student & Course Management System](https://dev.to/haresh_511/college-student-course-management-system-1on3) by Haresh B. on DEV, for course credits, extra student details and the per-subject grade report.

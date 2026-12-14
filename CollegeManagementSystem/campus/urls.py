from django.urls import path

from . import views

urlpatterns = [
    path("", views.dashboard, name="dashboard"),
    path("people/", views.people, name="people"),
    path("courses/", views.courses, name="courses"),
    path("leave/review/", views.review_leave, name="review_leave"),
    path("feedback/review/", views.review_feedback, name="review_feedback"),
    path("feedback/<int:pk>/reply/", views.reply_feedback, name="reply_feedback"),
    path(
        "subjects/<int:pk>/attendance/", views.take_attendance, name="take_attendance"
    ),
    path("subjects/<int:pk>/grades/", views.enter_grades, name="enter_grades"),
    path("leave/", views.my_leave, name="my_leave"),
    path("feedback/", views.my_feedback, name="my_feedback"),
]

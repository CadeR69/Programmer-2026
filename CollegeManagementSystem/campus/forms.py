from django import forms
from django.contrib.auth.forms import UserCreationForm

from .models import Course, Feedback, LeaveRequest, Subject, User


class NewUserForm(UserCreationForm):
    """Django's sign-up form, minus autofocus: the People page has two of these forms."""

    class Meta:
        model = User
        fields = ("username", "first_name", "last_name", "email")

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["username"].widget.attrs.pop("autofocus", None)


class TeacherForm(NewUserForm):
    def save(self, commit=True):
        user = super().save(commit=False)
        user.role = User.Role.TEACHER
        if commit:
            user.save()
        return user


class StudentForm(NewUserForm):
    course = forms.ModelChoiceField(queryset=Course.objects.all())
    date_of_birth = forms.DateField(
        required=False, widget=forms.DateInput(attrs={"type": "date"})
    )
    phone = forms.CharField(max_length=20, required=False)

    def save(self, commit=True):
        user = super().save(commit=False)
        user.role = User.Role.STUDENT
        if commit:
            user.save()
        return user


class CourseForm(forms.ModelForm):
    class Meta:
        model = Course
        fields = ("name",)


class SubjectForm(forms.ModelForm):
    class Meta:
        model = Subject
        fields = ("name", "course", "teacher", "credits")


class LeaveRequestForm(forms.ModelForm):
    start_date = forms.DateField(widget=forms.DateInput(attrs={"type": "date"}))
    end_date = forms.DateField(widget=forms.DateInput(attrs={"type": "date"}))

    class Meta:
        model = LeaveRequest
        fields = ("start_date", "end_date", "reason")

    def clean(self):
        cleaned = super().clean()
        start, end = cleaned.get("start_date"), cleaned.get("end_date")
        if start and end and end < start:
            self.add_error("end_date", "The end date can't be before the start date.")
        return cleaned


class FeedbackForm(forms.ModelForm):
    class Meta:
        model = Feedback
        fields = ("message",)


class ReplyForm(forms.ModelForm):
    class Meta:
        model = Feedback
        fields = ("reply",)

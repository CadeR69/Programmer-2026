from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Course, StudentProfile, Subject, User


@admin.register(User)
class CampusUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("Role", {"fields": ("role",)}),)
    add_fieldsets = UserAdmin.add_fieldsets + (("Role", {"fields": ("role",)}),)
    list_display = ("username", "first_name", "last_name", "role")
    list_filter = ("role",)


admin.site.register(Course)
admin.site.register(Subject)
admin.site.register(StudentProfile)

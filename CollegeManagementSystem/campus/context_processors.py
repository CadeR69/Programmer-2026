from django.conf import settings


def attendance_threshold(request):
    return {"threshold": settings.ATTENDANCE_WARNING_PERCENT}

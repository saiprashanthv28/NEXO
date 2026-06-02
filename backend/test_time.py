import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.utils import timezone
from datetime import timedelta
from api.models import Event

now = timezone.now()
try:
    events = Event.objects.filter(
        start_time__lte = now + timedelta(hours=2),
        end_time__gte = now
    )
    print(events.query)
except Exception as e:
    print("Filter failed:", e)


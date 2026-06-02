import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from api.models import Event
from django.utils import timezone
from datetime import datetime, timedelta

now_dt = timezone.now() + timedelta(hours=5, minutes=30)
now_date = now_dt.strftime("%Y-%m-%d")
now_time = now_dt.time()

print("IST time calculated:", now_dt)
print("now_date:", now_date, "now_time:", now_time)

events = Event.objects.filter(status="approved")
for e in events:
    if e.date == now_date:
        is_live = True
        if e.start_time and e.end_time:
            start_dt = datetime.combine(now_dt.date(), e.start_time)
            buffer_dt = start_dt - timedelta(hours=2)
            current_dt = datetime.combine(now_dt.date(), now_time)
            end_dt = datetime.combine(now_dt.date(), e.end_time)
            if not (buffer_dt <= current_dt <= end_dt):
                is_live = False
        print(f"Event {e.title} is_live: {is_live}")

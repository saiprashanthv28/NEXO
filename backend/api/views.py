from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
import json
from .models import Event, User, UserEventRegistration, UserNotification, UserProfile, Team, TeamMember, Message
from django.utils import timezone
from datetime import datetime, timedelta

@csrf_exempt
def login(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            username = data.get("username")
            password = data.get("password")
            role = data.get("role")

            user = User.objects.filter(username=username, password=password, role=role).first()
            if user:
                registered_events = [{"id": reg.event.id, "name": reg.event.title, "date": reg.event.date, "role": "Participant", "status": reg.status.capitalize(), "qr_token": str(reg.qr_token) if reg.status == 'confirmed' else None, "entry_scanned": reg.entry_scanned, "attendance_scanned": reg.attendance_scanned, "reg_id": reg.id} for reg in user.registrations.all()]
                skills_list = []
                bio_text = ""
                if hasattr(user, 'profile'):
                    try:
                        skills_list = json.loads(user.profile.skills) if user.profile.skills else []
                    except:
                        pass
                    bio_text = user.profile.bio or ""
                
                user_data = {
                    "username": user.username,
                    "role": user.role,
                    "name": user.name,
                    "department": user.department,
                    "year": user.year,
                    "rollNo": user.rollNo,
                    "email": user.email,
                    "registeredEvents": registered_events,
                    "skills": skills_list,
                    "bio": bio_text,
                    "projects": []
                }
                return JsonResponse({"status": "success", "user": user_data})
            return JsonResponse({"status": "error", "message": "Invalid credentials"})
        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)})
    return JsonResponse({"message": "API working"})

@csrf_exempt
def signup(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            username = data.get("username")
            if User.objects.filter(username=username).exists():
                return JsonResponse({"status": "error", "message": "Username already exists"})
            
            user = User.objects.create(
                username=username,
                password=data.get("password"),
                role=data.get("role"),
                name=data.get("name"),
                department=data.get("department"),
                year=data.get("year"),
                rollNo=data.get("rollNo"),
                email=data.get("email")
            )
            skills = data.get("skills", [])
            bio = data.get("bio", "")
            UserProfile.objects.create(user=user, skills=json.dumps(skills), bio=bio)
            
            user_data = {
                "username": user.username,
                "role": user.role,
                "name": user.name,
                "department": user.department,
                "year": user.year,
                "rollNo": user.rollNo,
                "email": user.email,
                "registeredEvents": [],
                "skills": skills,
                "bio": bio,
                "projects": []
            }
            return JsonResponse({"status": "success", "user": user_data})
        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)})

@csrf_exempt
def create_event(request):
    if request.method == "POST":
        data = json.loads(request.body)
        
        max_parts = data.get("maxParticipants")
        if max_parts == "": max_parts = None
        
        start_t = data.get("startTime")
        if start_t == "": start_t = None
        
        end_t = data.get("endTime")
        if end_t == "": end_t = None

        is_team_event = data.get("isTeamEvent", False)
        t_size = data.get("teamSize")
        if t_size == "": t_size = None

        Event.objects.create(
            title=data.get("title") or data.get("name") or "",
            description=data.get("description") or "",
            date=data.get("date") or "",
            time=data.get("time") or "",
            start_time=start_t,
            end_time=end_t,
            max_participants=max_parts,
            is_team_event=is_team_event,
            team_size=t_size,
            venue=data.get("venue") or "",
            created_by=data.get("created_by") or data.get("createdBy") or "",
            status="pending",
            faculty_comment=""
        )
        return JsonResponse({"status": "success"})

@csrf_exempt
def approve_event(request):
    if request.method == "POST":
        data = json.loads(request.body)
        event = Event.objects.filter(id=data.get("id")).first()
        if event:
            event.status = "approved"
            event.save()
            return JsonResponse({"status": "success"})
        return JsonResponse({"status": "error", "message": "Event not found"})

@csrf_exempt
def reject_event(request):
    if request.method == "POST":
        data = json.loads(request.body)
        event = Event.objects.filter(id=data.get("id")).first()
        if event:
            event.status = "rejected"
            event.faculty_comment = data.get("reason", "")
            event.save()
            return JsonResponse({"status": "success"})
        return JsonResponse({"status": "error", "message": "Event not found"})

def get_events(request):
    events = []
    for e in Event.objects.all():
        ccount = UserEventRegistration.objects.filter(event=e, status='confirmed').count()
        events.append({
            "id": e.id,
            "name": e.title,
            "description": e.description,
            "date": e.date,
            "time": e.time,
            "startTime": e.start_time.strftime("%H:%M") if e.start_time else None,
            "endTime": e.end_time.strftime("%H:%M") if e.end_time else None,
            "maxParticipants": e.max_participants,
            "isTeamEvent": e.is_team_event,
            "teamSize": e.team_size,
            "confirmedCount": ccount,
            "venue": e.venue,
            "createdBy": e.created_by,
            "status": e.status,
            "facultyComment": e.faculty_comment
        })
    return JsonResponse({"events": events})

@csrf_exempt
def register_event(request):
    if request.method == "POST":
        data = json.loads(request.body)
        user = User.objects.filter(username=data.get("username")).first()
        event = Event.objects.filter(id=data.get("eventId")).first()
        if user and event:
            status = 'confirmed'
            if event.max_participants:
                ccount = UserEventRegistration.objects.filter(event=event, status='confirmed').count()
                if ccount >= event.max_participants:
                    status = 'waiting'
            
            registration, created = UserEventRegistration.objects.get_or_create(user=user, event=event)
            if created:
                registration.status = status
                registration.save()
            qr_response = str(registration.qr_token) if registration.status == 'confirmed' else None
            return JsonResponse({"status": "success", "registration_status": registration.status, "qr_token": qr_response, "reg_id": registration.id})
        return JsonResponse({"status": "error", "message": "User or Event not found"})

@csrf_exempt
def unregister_event(request):
    if request.method == "POST":
        data = json.loads(request.body)
        user = User.objects.filter(username=data.get("username")).first()
        event = Event.objects.filter(id=data.get("eventId")).first()
        if user and event:
            reg = UserEventRegistration.objects.filter(user=user, event=event).first()
            if reg:
                was_confirmed = (reg.status == 'confirmed')
                reg.delete()
                
                # Auto Promotion
                if was_confirmed and event.max_participants:
                    next_waiting = UserEventRegistration.objects.filter(event=event, status='waiting').order_by('created_at').first()
                    if next_waiting:
                        next_waiting.status = 'confirmed'
                        next_waiting.save()
                        UserNotification.objects.create(
                            user=next_waiting.user,
                            message=f"🎉 You are moved from waiting list to confirmed for event '{event.title}'"
                        )

            return JsonResponse({"status": "success"})
        return JsonResponse({"status": "error", "message": "User or Event not found"})

def view_registrations(request, event_id):
    try:
        registrations = UserEventRegistration.objects.filter(event_id=event_id)
        data = []
        for reg in registrations:
            data.append({
                "participantName": reg.user.name or reg.user.username,
                "contact": reg.user.email or "N/A",
                "registerNumber": reg.user.rollNo or "N/A",
                "department": reg.user.department or "N/A",
                "academicYear": reg.user.year or "N/A",
            })
        return JsonResponse({"status": "success", "registrations": data})
    except Exception as e:
        return JsonResponse({"status": "error", "message": str(e)})

def live_events(request):
    events = Event.objects.filter(status="approved")
    live_list = []
    
    # Ensuring consistent system local time mapping (IST +5:30) independent of django timezone setting
    now_dt = timezone.now() + timedelta(hours=5, minutes=30)
    now_date = now_dt.strftime("%Y-%m-%d")
    now_time = now_dt.time()
    
    for e in events:
        if e.date == now_date:
            is_live = True
            if e.start_time and e.end_time:
                start_dt = datetime.combine(now_dt.date(), e.start_time)
                buffer_dt = start_dt - timedelta(hours=2)
                current_dt = datetime.combine(now_dt.date(), now_time)
                end_dt = datetime.combine(now_dt.date(), e.end_time)
                
                # Check if current time is within (start - 2h) and end time
                if not (buffer_dt <= current_dt <= end_dt):
                    is_live = False

            if is_live:
                live_list.append({
                    "id": e.id,
                    "name": e.title,
                    "description": e.description,
                    "date": e.date,
                    "time": e.time,
                    "venue": e.venue,
                    "createdBy": e.created_by,
                    "status": e.status
                })
    return JsonResponse({"events": live_list})

@csrf_exempt
def verify_qr(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            qr_token = data.get("qr_token")
            event_id = data.get("event_id")
            
            registration = UserEventRegistration.objects.filter(qr_token=qr_token, event_id=event_id).first()
            if not registration:
                return JsonResponse({"status": "error", "message": "Invalid QR"})
            
            user_name = registration.user.name or registration.user.username
            event_name = registration.event.title
            
            if not registration.entry_scanned:
                registration.entry_scanned = True
                registration.save()
                return JsonResponse({
                    "status": "success", 
                    "message": "Entry Allowed",
                    "user": user_name,
                    "event": event_name
                })
            
            elif registration.entry_scanned and not registration.attendance_scanned:
                registration.attendance_scanned = True
                registration.save()
                return JsonResponse({
                    "status": "success", 
                    "message": "Attendance Marked",
                    "user": user_name,
                    "event": event_name
                })
            
            else:
                return JsonResponse({
                    "status": "error", 
                    "message": "Already Completed",
                    "user": user_name,
                    "event": event_name
                })

        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)})
    return JsonResponse({"status": "error", "message": "Invalid request"})

def event_participants(request, event_id):
    try:
        registrations = UserEventRegistration.objects.filter(event_id=event_id)
        participants = []
        for reg in registrations:
            participants.append({
                "name": reg.user.name or reg.user.username,
                "entry_scanned": reg.entry_scanned,
                "attendance_scanned": reg.attendance_scanned
            })
        return JsonResponse({"status": "success", "participants": participants})
    except Exception as e:
        return JsonResponse({"status": "error", "message": str(e)})

def get_notifications(request, username):
    user = User.objects.filter(username=username).first()
    if not user:
        return JsonResponse({"status": "error", "message": "User not found"})
    
    nots = UserNotification.objects.filter(user=user, is_read=False)
    msgs = [n.message for n in nots]
    nots.update(is_read=True)
    return JsonResponse({"status": "success", "notifications": msgs})

def user_registrations(request, username):
    user = User.objects.filter(username=username).first()
    if user:
        registered_events = [{"id": reg.event.id, "name": reg.event.title, "date": reg.event.date, "role": "Participant", "status": reg.status.capitalize(), "qr_token": str(reg.qr_token) if reg.status == 'confirmed' else None, "entry_scanned": reg.entry_scanned, "attendance_scanned": reg.attendance_scanned, "reg_id": reg.id} for reg in user.registrations.all()]
        return JsonResponse({"status": "success", "registeredEvents": registered_events})
    return JsonResponse({"status": "error", "message": "User not found"})

def download_od(request, registration_id):
    try:
        reg = UserEventRegistration.objects.filter(id=registration_id).first()
        if not reg:
            return HttpResponse("Registration not found", status=404)
        
        if not (reg.entry_scanned and reg.attendance_scanned):
            return HttpResponse("Attendance not completed", status=403)
        
        from reportlab.pdfgen import canvas
        from reportlab.lib.pagesizes import A4
        import io
        
        buffer = io.BytesIO()
        p = canvas.Canvas(buffer, pagesize=A4)
        width, height = A4
        
        p.setFont("Helvetica-Bold", 24)
        p.drawCentredString(width / 2.0, height - 100, "ON DUTY CERTIFICATE")
        
        p.setFont("Helvetica", 14)
        text = p.beginText(100, height - 200)
        text.setLeading(24)
        
        sname = reg.user.name or reg.user.username
        ename = reg.event.title
        cname = reg.event.created_by
        edate = reg.event.date
        evenue = reg.event.venue
        stime = reg.event.start_time.strftime("%H:%M") if reg.event.start_time else "(Not Specified)"
        etime = reg.event.end_time.strftime("%H:%M") if reg.event.end_time else "(Not Specified)"
        
        body = [
            f"This is to certify that {sname}",
            f"has participated in {ename}",
            f"organized by {cname}.",
            "",
            f"The event was conducted on {edate}",
            f"at {evenue} from {stime} to {etime}.",
            "",
            "He/She is granted On Duty."
        ]
        
        for line in body:
            text.textLine(line)
            
        p.drawText(text)
        
        # Signature
        p.drawString(100, 100, "Date: " + edate)
        p.drawString(width - 250, 100, "Authorized Signatory")
        
        p.showPage()
        p.save()
        
        buffer.seek(0)
        response = HttpResponse(buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="OD_{sname}_{ename}.pdf"'
        return response
    except Exception as e:
        return HttpResponse(str(e), status=500)

@csrf_exempt
def create_team(request):
    if request.method == "POST":
        data = json.loads(request.body)
        user = User.objects.filter(username=data.get("username")).first()
        event = Event.objects.filter(id=data.get("event_id")).first()
        if user and event:
            team_name = data.get("team_name", f"{user.username}'s Team")
            team = Team.objects.create(event=event, name=team_name, leader=user, max_members=event.team_size or 1)
            TeamMember.objects.create(team=team, user=user, status='accepted')
            return JsonResponse({"status": "success", "team_id": team.id})
        return JsonResponse({"status": "error", "message": "User or Event not found"})

@csrf_exempt
def join_team_request(request):
    if request.method == "POST":
        data = json.loads(request.body)
        user = User.objects.filter(username=data.get("username")).first()
        team = Team.objects.filter(id=data.get("team_id")).first()
        if user and team:
            if team.members.filter(status='accepted').count() >= team.max_members:
                return JsonResponse({"status": "error", "message": "Team is full"})
            if TeamMember.objects.filter(team=team, user=user).exists():
                return JsonResponse({"status": "error", "message": "Already requested or invited"})
            req_type = data.get("type", "request")
            status = "invited" if req_type == "invite" else "pending"
            TeamMember.objects.create(team=team, user=user, status=status)
            if status == "invited":
                UserNotification.objects.create(user=user, message=f"You received an invite to join '{team.name}'.")
            else:
                UserNotification.objects.create(user=team.leader, message=f"{user.username} requested to join your team '{team.name}'.")
            return JsonResponse({"status": "success"})
        return JsonResponse({"status": "error"})

@csrf_exempt
def handle_join_request(request):
    if request.method == "POST":
        data = json.loads(request.body)
        member = TeamMember.objects.filter(id=data.get("request_id")).first()
        if member:
            action = data.get("action")
            if action == "accept":
                if member.team.members.filter(status='accepted').count() >= member.team.max_members:
                    return JsonResponse({"status": "error", "message": "Team full"})
                member.status = "accepted"
                member.save()
                UserNotification.objects.create(user=member.user, message=f"Your request to join '{member.team.name}' was accepted!")
            elif action == "reject":
                member.delete()
            return JsonResponse({"status": "success"})
        return JsonResponse({"status": "error"})

def get_event_teams(request, event_id):
    event = Event.objects.filter(id=event_id).first()
    if not event:
        return JsonResponse({"status": "error"})
    
    teams = Team.objects.filter(event=event)
    teams_data = []
    for t in teams:
        members = [{"username": m.user.username, "status": m.status, "request_id": m.id} for m in t.members.all()]
        teams_data.append({
            "id": t.id,
            "name": t.name,
            "leader": t.leader.username,
            "max": t.max_members,
            "members": members,
            "accepted_count": t.members.filter(status="accepted").count()
        })
    
    # Solo participants (registered but not in any team for this event)
    team_users = TeamMember.objects.filter(team__event=event).values_list('user_id', flat=True)
    solos = UserEventRegistration.objects.filter(event=event).exclude(user_id__in=team_users)
    solo_data = []
    for reg in solos:
        skills = []
        bio = ""
        if hasattr(reg.user, 'profile'):
            try: skills = json.loads(reg.user.profile.skills)
            except: pass
            bio = reg.user.profile.bio or ""
        solo_data.append({
            "username": reg.user.username,
            "name": reg.user.name,
            "skills": skills,
            "bio": bio
        })
        
    return JsonResponse({"status": "success", "teams": teams_data, "available_participants": solo_data})

def get_user_profile(request, username):
    user = User.objects.filter(username=username).first()
    if user:
        skills = []
        bio = ""
        if hasattr(user, 'profile'):
            try: skills = json.loads(user.profile.skills)
            except: pass
            bio = user.profile.bio or ""
        return JsonResponse({"status": "success", "username": user.username, "name": user.name, "skills": skills, "bio": bio})
    return JsonResponse({"status": "error"})

@csrf_exempt
def send_message(request):
    if request.method == "POST":
        data = json.loads(request.body)
        sender = User.objects.filter(username=data.get("sender")).first()
        receiver = User.objects.filter(username=data.get("receiver")).first() if data.get("receiver") else None
        team = Team.objects.filter(id=data.get("team_id")).first() if data.get("team_id") else None
        
        if sender and (receiver or team):
            # Enforce Team Chat Access
            if team:
                if not TeamMember.objects.filter(team=team, user=sender, status="accepted").exists() and getattr(team, 'leader', None) != sender:
                    return JsonResponse({"status": "error", "message": "Access Denied"})
            Message.objects.create(sender=sender, receiver=receiver, team=team, content=data.get("content"))
            return JsonResponse({"status": "success"})
    return JsonResponse({"status": "error"})

def get_messages(request, user1, user2):
    msgs = Message.objects.filter(sender__username__in=[user1, user2], receiver__username__in=[user1, user2]).order_by('timestamp')
    data = [{"sender": m.sender.username, "content": m.content, "timestamp": m.timestamp.strftime("%Y-%m-%d %H:%M")} for m in msgs]
    return JsonResponse({"status": "success", "messages": data})

def get_team_messages(request, team_id, username):
    team = Team.objects.filter(id=team_id).first()
    user = User.objects.filter(username=username).first()
    if not team or not user:
        return JsonResponse({"status": "error", "message": "Not found"})
    
    # Enforce Team Chat Access
    if not TeamMember.objects.filter(team=team, user=user, status="accepted").exists() and getattr(team, 'leader', None) != user:
        return JsonResponse({"status": "error", "message": "Access Denied"})
        
    msgs = Message.objects.filter(team_id=team_id).order_by('timestamp')
    data = [{"sender": m.sender.username, "content": m.content, "timestamp": m.timestamp.strftime("%Y-%m-%d %H:%M")} for m in msgs]
    return JsonResponse({"status": "success", "messages": data})
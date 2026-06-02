from django.contrib import admin
from django.urls import path
from api.views import login, signup, create_event, get_events, approve_event, reject_event, register_event, unregister_event, view_registrations, live_events, verify_qr, event_participants, get_notifications, download_od, user_registrations, create_team, join_team_request, handle_join_request, get_event_teams, get_user_profile, send_message, get_messages, get_team_messages

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/login/', login),
    path('api/signup/', signup),
    path('api/create-event/', create_event),
    path('api/events/', get_events),
    path('api/approve-event/', approve_event),
    path('api/reject-event/', reject_event),
    path('api/register-event/', register_event),
    path('api/unregister-event/', unregister_event),
    path('api/registrations/<int:event_id>/', view_registrations),
    path('api/live-events/', live_events),
    path('api/verify-qr/', verify_qr),
    path('api/event-participants/<int:event_id>/', event_participants),
    path('api/notifications/<str:username>/', get_notifications),
    path('api/download-od/<int:registration_id>/', download_od),
    path('api/user-registrations/<str:username>/', user_registrations),
    path('api/create-team/', create_team),
    path('api/join-team-request/', join_team_request),
    path('api/handle-join-request/', handle_join_request),
    path('api/event-teams/<int:event_id>/', get_event_teams),
    path('api/user-profile/<str:username>/', get_user_profile),
    path('api/send-message/', send_message),
    path('api/messages/<str:user1>/<str:user2>/', get_messages),
    path('api/team-messages/<int:team_id>/<str:username>/', get_team_messages),
]
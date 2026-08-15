from flask import Blueprint, request, jsonify
from twilio.rest import Client  # or use a free SMS API
import os

sos_bp = Blueprint('sos', __name__)

@sos_bp.route('/api/sos', methods=['POST'])
def send_sos():
    data = request.get_json()
    contacts = data.get('contacts', [])
    maps_url = data.get('mapsUrl', '')

    message_body = (
        f"🆘 EMERGENCY ALERT from MooVit\n"
        f"Your contact needs help!\n"
        f"📍 Live Location: {maps_url}\n"
        f"Please reach them immediately or call emergency services."
    )

    # Note: Requires setting environment variables or configuring Twilio
    try:
        client = Client(os.getenv('TWILIO_ACCOUNT_SID'), os.getenv('TWILIO_AUTH_TOKEN'))
        for contact in contacts:
            client.messages.create(
                body=message_body,
                from_=os.getenv('TWILIO_PHONE_NUMBER'),
                to=contact['phone']
            )
        return jsonify({"status": "sent", "count": len(contacts)})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

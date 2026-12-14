r"""Profile Card Generator: a small Flask app that validates a profile and returns it as JSON.

Run it:
    Windows:        python -m venv .venv
                    .venv\Scripts\python -m pip install -r requirements.txt
                    .venv\Scripts\python app.py
    macOS / Linux:  python3 -m venv .venv
                    .venv/bin/python -m pip install -r requirements.txt
                    .venv/bin/python app.py
Then open http://127.0.0.1:5000
"""
import os

from flask import Flask, jsonify, request

MAX_NAME = 60
MAX_BIO = 280
MAX_URL = 500

app = Flask(__name__)


@app.get("/")
def home():
    return app.send_static_file("index.html")


def validate(data):
    """Returns (profile, errors). profile has name, bio and image_url; errors maps a field name to a message.
    The server is the real check: the browser can be skipped with curl or a script."""
    if not isinstance(data, dict):
        return None, {"form": "Send the profile as a JSON object."}
    errors = {}
    profile = {}
    rules = (("name", "Name", MAX_NAME), ("bio", "Bio", MAX_BIO), ("image_url", "Image URL", MAX_URL))
    for field, label, limit in rules:
        value = data.get(field)
        if value is None:
            errors[field] = f"{label} is required."
        elif not isinstance(value, str):
            errors[field] = f"{label} must be text."
        elif not value.strip():
            errors[field] = f"{label} is required."
        elif len(value.strip()) > limit:
            errors[field] = f"{label} must be at most {limit} characters."
        elif field == "image_url" and not value.strip().startswith("https://"):
            errors[field] = "Use an image address that starts with https://"
        else:
            profile[field] = value.strip()
    return profile, errors


@app.post("/profile")
def create_profile():
    profile, errors = validate(request.get_json(silent=True))
    if errors:
        return jsonify({"errors": errors}), 400
    # Sent back as typed: the page shows it with textContent, so no HTML escaping here.
    return jsonify(profile)


if __name__ == "__main__":
    app.run(debug=True, port=int(os.environ.get("PORT", "5000")))

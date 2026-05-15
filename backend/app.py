"""
Sunstroke Protection System - Flask Backend
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from datetime import datetime
import bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from db_config import DB_CONFIG
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
CORS(app)  # Allow frontend requests from any origin

# Setup JWT
app.config["JWT_SECRET_KEY"] = os.environ.get("JWT_SECRET_KEY", "change-me-in-production")
jwt = JWTManager(app)

# ─── Database Helper ────────────────────────────────────────────────────────

def get_db():
    """Return a fresh MySQL connection."""
    return mysql.connector.connect(**DB_CONFIG)

# ─── Auth Routes ────────────────────────────────────────────────────────────

@app.route("/", methods=["GET"])
def index():
    return jsonify({
        "status": "Sunstroke Protection System API is running",
        "version": "1.0"
    })


@app.route("/auth/register", methods=["POST"])
def register():
    try:
        data = request.get_json()
        email = data.get("email")
        password = data.get("password")
        
        if not email or not password:
            return jsonify({"error": "Email and password required"}), 400
            
        hashed_pw = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
        
        conn = get_db()
        cursor = conn.cursor()
        
        # Check if user exists
        cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            return jsonify({"error": "User already exists"}), 400
            
        cursor.execute("INSERT INTO users (email, password_hash) VALUES (%s, %s)", (email, hashed_pw))
        user_id = cursor.lastrowid
        
        # Insert default thresholds for the new user
        cursor.execute("INSERT INTO thresholds (user_id) VALUES (%s)", (user_id,))
        
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify({"message": "User registered successfully"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/auth/login", methods=["POST"])
def login():
    try:
        data = request.get_json()
        email = data.get("email")
        password = data.get("password")
        
        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()
        cursor.close()
        conn.close()
        
        if user and bcrypt.checkpw(password.encode("utf-8"), user["password_hash"].encode("utf-8")):
            access_token = create_access_token(identity=str(user["id"]))
            return jsonify({"token": access_token, "user_id": user["id"]}), 200
        else:
            return jsonify({"error": "Invalid credentials"}), 401
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ─── Threshold Logic ─────────────────────────────────────────────────────────

def classify_risk(temperature, humidity, heart_rate, body_temperature, thresholds):
    """
    Rule-based threshold classification based on user-defined limits.
    Priority: Critical > Warning > Normal
    """
    reasons = []
    level = "Normal"  # default
    
    # Thresholds unpack
    max_t = float(thresholds["max_temp"])
    max_h = float(thresholds["max_humidity"])
    max_hr = int(thresholds["max_hr"])
    max_bt = float(thresholds["max_body_temp"])

    # Temperature rules
    if temperature > max_t:
        level = "Critical"
        reasons.append(f"Ambient temp {temperature}°C exceeds {max_t}°C.")
    elif temperature >= max_t - 3:
        if level != "Critical": level = "Warning"
        reasons.append(f"Ambient temp {temperature}°C is close to max {max_t}°C.")

    # Heart rate rules
    if heart_rate > max_hr:
        level = "Critical"
        reasons.append(f"Heart rate {heart_rate} bpm exceeds {max_hr} bpm.")
    elif heart_rate > max_hr - 20:
        if level != "Critical": level = "Warning"
        reasons.append(f"Heart rate {heart_rate} bpm is elevated.")

    # Body temperature rules
    if body_temperature > max_bt:
        level = "Critical"
        reasons.append(f"Body temp {body_temperature}°C exceeds {max_bt}°C.")
    elif body_temperature >= max_bt - 1:
        if level != "Critical": level = "Warning"
        reasons.append(f"Body temp {body_temperature}°C indicates fever.")

    # Humidity compounding
    if humidity > max_h and level == "Warning":
        level = "Critical"
        reasons.append(f"High humidity {humidity}% worsens heat stress risk.")
    elif humidity > max_h - 10 and level == "Normal":
        level = "Warning"
        reasons.append(f"Humidity {humidity}% increases heat discomfort.")

    # Build message
    if level == "Normal":
        message = "All parameters within safe range. Stay hydrated."
    elif level == "Warning":
        message = "⚠️ Warning: " + " ".join(reasons) + " Drink water, rest in shade."
    else:
        message = "🚨 CRITICAL: " + " ".join(reasons) + " Seek immediate cooling."

    return level, message

@app.route("/threshold", methods=["GET"])
@jwt_required()
def get_threshold():
    user_id = get_jwt_identity()
    try:
        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM thresholds WHERE user_id = %s", (user_id,))
        thresh = cursor.fetchone()
        cursor.close()
        conn.close()
        return jsonify(thresh)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/threshold", methods=["POST"])
@jwt_required()
def update_threshold():
    user_id = get_jwt_identity()
    data = request.get_json()
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            UPDATE thresholds 
            SET max_temp=%s, max_humidity=%s, max_hr=%s, max_body_temp=%s
            WHERE user_id=%s
        """, (data.get("max_temp"), data.get("max_humidity"), data.get("max_hr"), data.get("max_body_temp"), user_id))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({"message": "Thresholds updated"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ─── Data Routes ─────────────────────────────────────────────────────────────

@app.route("/predict", methods=["POST"])
@jwt_required()
def predict():
    user_id = get_jwt_identity()
    try:
        data = request.get_json()
        temperature = float(data["temperature"])
        humidity = float(data["humidity"])
        heart_rate = int(data["heart_rate"])
        body_temperature = float(data["body_temperature"])
        latitude = data.get("latitude")
        longitude = data.get("longitude")

        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        
        # Get thresholds
        cursor.execute("SELECT * FROM thresholds WHERE user_id = %s", (user_id,))
        thresholds = cursor.fetchone()
        
        status, message = classify_risk(temperature, humidity, heart_rate, body_temperature, thresholds)
        
        cursor.execute(
            """INSERT INTO readings
               (user_id, temperature, humidity, heart_rate, body_temperature, status, message, latitude, longitude)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (user_id, temperature, humidity, heart_rate, body_temperature,
             status, message, latitude, longitude)
        )
        conn.commit()
        reading_id = cursor.lastrowid
        cursor.close()
        conn.close()

        return jsonify({
            "id": reading_id,
            "status": status,
            "message": message,
            "inputs": {
                "temperature": temperature,
                "humidity": humidity,
                "heart_rate": heart_rate,
                "body_temperature": body_temperature
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/history", methods=["GET"])
@jwt_required()
def history():
    user_id = get_jwt_identity()
    try:
        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM readings WHERE user_id = %s ORDER BY timestamp DESC LIMIT 100", (user_id,))
        rows = cursor.fetchall()
        cursor.close()
        conn.close()
        for row in rows:
            if row.get("timestamp"):
                row["timestamp"] = str(row["timestamp"])
        return jsonify(rows)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/contacts", methods=["GET"])
@jwt_required()
def get_contacts():
    user_id = get_jwt_identity()
    try:
        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM contacts WHERE user_id = %s ORDER BY created_at DESC", (user_id,))
        rows = cursor.fetchall()
        cursor.close()
        conn.close()
        for row in rows:
            if row.get("created_at"):
                row["created_at"] = str(row["created_at"])
        return jsonify(rows)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/contacts", methods=["POST"])
@jwt_required()
def add_contact():
    user_id = get_jwt_identity()
    try:
        data = request.get_json()
        name = data.get("name")
        phone = data.get("phone")
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO contacts (user_id, name, phone) VALUES (%s, %s, %s)", (user_id, name, phone))
        conn.commit()
        new_id = cursor.lastrowid
        cursor.close()
        conn.close()
        return jsonify({"id": new_id, "name": name, "phone": phone}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/contacts/<int:contact_id>", methods=["DELETE"])
@jwt_required()
def delete_contact(contact_id):
    user_id = get_jwt_identity()
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM contacts WHERE id = %s AND user_id = %s", (contact_id, user_id))
        conn.commit()
        affected = cursor.rowcount
        cursor.close()
        conn.close()
        if affected == 0:
            return jsonify({"error": "Contact not found"}), 404
        return jsonify({"message": "Contact deleted successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/alert", methods=["POST"])
@jwt_required()
def trigger_alert():
    user_id = get_jwt_identity()
    data = request.get_json()
    status = data.get("status", "Critical")
    message = data.get("message", "Simulated escalation alert")
    
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO alerts (user_id, status, message) VALUES (%s, %s, %s)", (user_id, status, message))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({"message": "Escalation logic triggered and logged."}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    print("🌞 Sunstroke Protection System - Backend Running")
    app.run(debug=True, host="0.0.0.0", port=5000)
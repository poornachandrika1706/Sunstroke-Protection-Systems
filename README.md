# Sunstroke Protection System

A full-stack web application designed to monitor environmental and physiological data to prevent sunstroke. This project utilizes a strictly deterministic, threshold-based logic (no AI/ML) to classify risk and trigger escalation alerts.

## 🛠 Tech Stack
- **Frontend**: React.js (Vite), CSS3, Web Bluetooth API
- **Backend**: Python (Flask), JWT Authentication, bcrypt
- **Database**: MySQL

---

## 🚀 How to Run Manually on Localhost

Follow these steps to set up and run the application on your local machine.

### 1. Database Setup (MySQL)
1. Ensure you have MySQL installed and running on your machine.
2. Open your MySQL client (e.g., MySQL Workbench, DBeaver, or CLI).
3. Open and run the `database/schema.sql` script to create the `sunstroke_db` database and all required tables (`users`, `readings`, `thresholds`, `contacts`, `alerts`).

### 2. Backend Setup (Flask)
1. Open a new terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Update the Database Configuration:
   - Open `backend/db_config.py`.
   - Update the `user` and `password` fields to match your local MySQL credentials.
3. Install the required Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the Flask server:
   ```bash
   python app.py
   ```
   *The backend will now be running at `http://localhost:5000`.*

### 3. Frontend Setup (React/Vite)
1. Open a second (new) terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the necessary Node.js dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The terminal will provide a local URL (usually `http://localhost:5173`). Open this URL in your web browser to view the application.*

---

## 📡 API Endpoints

| Method | Route | Description | Auth Required |
|--------|-------|-------------|---------------|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Authenticate and receive JWT token | No |
| POST | `/predict` | Submit readings, get risk classification | Yes |
| GET | `/history` | Fetch user's past readings | Yes |
| GET | `/threshold` | Get custom risk thresholds | Yes |
| POST | `/threshold` | Update custom risk thresholds | Yes |
| GET | `/contacts` | List user's emergency contacts | Yes |
| POST | `/contacts` | Add a new emergency contact | Yes |
| DELETE | `/contacts/<id>` | Remove an emergency contact | Yes |
| POST | `/alert` | Trigger escalation alert logic | Yes |
| GET | `/health` | Backend health check | No |

---

## ⚠️ Notes
- **Bluetooth:** The frontend uses the experimental Web Bluetooth API. If your browser or device does not support it, clicking "Connect Device" will automatically fall back to generating simulated sensor data.
- **Security:** Ensure you update the `JWT_SECRET_KEY` in `backend/app.py` before deploying to a production environment.
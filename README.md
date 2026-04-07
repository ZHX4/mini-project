# Online Quiz Platform (SCQ/MCQ Bank)

Production-ready university mini project built with:

- Frontend: React + Tailwind CSS + GSAP
- Backend: Plain PHP REST API (no framework)
- Database: MySQL

## One Command Presentation Run (Windows)

From the project root, run:

```powershell
.\start-project.cmd
```

This single command will:

- Create missing env files from templates
- Start a local project-scoped MySQL instance on port `3307`
- Apply `backend/sql/schema.sql` and `backend/sql/seed.sql`
- Install frontend dependencies if missing
- Start backend API on `http://127.0.0.1:8000`
- Start frontend app on `http://127.0.0.1:5173`

Prerequisites on the target PC:

- Node.js + npm available in PATH
- PHP 8+ available in PATH
- MySQL Server installed (for `mysqld.exe` and `mysql.exe`)

## Features

### User Side

- Start quiz using only a username
- Backend-generated temporary session token
- Randomized question set per attempt (default 15 from settings)
- SCQ + MCQ support in one-question-per-screen exam UI
- Progress indicator and timer
- Automatic grading on submission
- Result page with score + correct answers vs user answers
- Full attempt persistence

### Admin Side

- JWT-based admin login
- Dashboard statistics cards
- Question bank create/edit/delete (SCQ/MCQ)
- Attempts list with scores and status
- Settings management (question count, timer, title)

## Project Structure

```text
backend/
  config/
  controllers/
  core/
  middleware/
  models/
  public/
  routes/
  services/
  sql/

frontend/
  src/
    animations/
    components/
    hooks/
    pages/
    services/
    styles/
    utils/
```

## Database Setup

1. Create a database and import schema:

```bash
mysql -u root -p < backend/sql/schema.sql
```

1. Seed sample data:

```bash
mysql -u root -p < backend/sql/seed.sql
```

Default database name in scripts: `quiz_platform`.

## Backend Setup

1. Copy environment template:

```bash
copy backend/.env.example backend/.env
```

2. Update DB credentials and JWT secret in `backend/.env`.

3. Start PHP server from `backend/public`:

```bash
cd backend/public
php -S localhost:8000
```

## Frontend Setup

1. Copy environment template:

```bash
copy frontend/.env.example frontend/.env
```

1. Install dependencies:

```bash
cd frontend
npm install
```

1. Start development server:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## Default Admin Credentials

- Username: `admin`
- Password: `Admin@123`

## Core API Endpoints

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/session/start`
- `GET /api/questions/random`
- `POST /api/quiz/submit`
- `GET /api/quiz/results/{attemptId}`
- `GET /api/admin/questions`
- `POST /api/admin/questions`
- `PUT /api/admin/questions/{id}`
- `DELETE /api/admin/questions/{id}`
- `GET /api/admin/attempts`
- `GET /api/admin/settings`
- `PUT /api/admin/settings`

## Scoring Rules

- SCQ: full point only for exact correct option
- MCQ (partial credit):

```text
score = max(0, (TP - FP) / totalCorrect)
```

Where:

- `TP` = correctly selected options
- `FP` = wrongly selected options

Each question max score is `1.0`.

## Security Notes

- Prepared statements everywhere (PDO)
- Admin endpoints protected by JWT middleware
- Correct answers hidden before submission
- Input validation on backend controllers
- CORS configured for frontend origin

## Demo Flow

1. Open homepage and enter username
2. Start quiz session
3. Answer randomized SCQ/MCQ questions
4. Submit and review instant results
5. Login as admin and inspect attempts/questions/settings

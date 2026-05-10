# Authentication To-Do Application

> A full-stack authentication-based To-Do application built using FastAPI, React, and TypeScript. The system supports secure user registration, login authentication, protected routes, JWT-based authorization, responsive UI design, and API integration using Axios. The application demonstrates full-stack development, REST API implementation, authentication workflows, and modern frontend/backend integration practices.

## Technologies Used

* **Backend:** FastAPI, Python 3.10+, JWT (`python-jose`), Passlib (bcrypt), Uvicorn
* **Frontend:** React 18, TypeScript, Vite, React Router DOM, Axios, Vanilla CSS

## Installation & Setup

### Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the development server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

* `POST /register` - Register a new user
* `POST /login` - Login and receive a JWT token
* `GET /protected` - Access a protected route (requires Bearer token)
* `PUT /user/account-type` - Set user account type (Personal, Work, School)
* `GET /tasks` - Fetch all tasks for the authenticated user
* `POST /tasks` - Create a new task
* `PUT /tasks/{task_id}` - Update a task (title or completion status)
* `DELETE /tasks/{task_id}` - Delete a task

## Features

- Secure password hashing with bcrypt
- JWT token handling and persistence
- Clean API structure with error handling and logging
- TypeScript typing and state management
- Protected routes in React Router
- **Task Management:** Create, toggle, and delete tasks
- **Personalized Onboarding:** Select account type on first login
- Premium minimalistic monochrome UI with glassmorphism

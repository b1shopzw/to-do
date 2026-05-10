from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
import bcrypt
from jose import jwt, JWTError
import logging
from typing import Optional, List
import uuid

app = FastAPI()

# Logging
logging.basicConfig(
    filename="app.log",
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "secret123"

security = HTTPBearer()

users = {} # {username: {"password": hashed_pw, "account_type": str}}
tasks_db = []

class User(BaseModel):
    username: str
    password: str

class TaskCreate(BaseModel):
    title: str
    priority: Optional[str] = "Medium"
    due_date: Optional[str] = None
    description: Optional[str] = ""

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    completed: Optional[bool] = None
    priority: Optional[str] = None
    due_date: Optional[str] = None
    description: Optional[str] = None

class AccountTypeUpdate(BaseModel):
    account_type: str

@app.post("/register")
def register(user: User):
    if user.username in users:
        raise HTTPException(status_code=400, detail="User already exists")

    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(user.password.encode('utf-8'), salt).decode('utf-8')
    users[user.username] = {
        "password": hashed,
        "account_type": None
    }

    logging.info(f"User registered: {user.username}")

    return {"message": "User created"}

@app.post("/login")
def login(user: User):
    user_data = users.get(user.username)
    
    if not user_data or not bcrypt.checkpw(user.password.encode('utf-8'), user_data["password"].encode('utf-8')):
        logging.error("Invalid login attempt")
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = jwt.encode({"sub": user.username}, SECRET_KEY)

    return {"token": token}

@app.get("/protected")
def protected(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        username = payload["sub"]
        user_data = users.get(username, {})
        
        return {
            "message": "Protected route accessed",
            "user": username,
            "account_type": user_data.get("account_type")
        }

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.put("/user/account-type")
def update_account_type(data: AccountTypeUpdate, credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        username = payload["sub"]
        
        if username in users:
            users[username]["account_type"] = data.account_type
            return {"message": "Account type updated", "account_type": data.account_type}
        
        raise HTTPException(status_code=404, detail="User not found")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.get("/tasks")
def get_tasks(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user = payload["sub"]
        user_tasks = [t for t in tasks_db if t["user"] == user]
        return user_tasks
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.post("/tasks")
def create_task(task: TaskCreate, credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user = payload["sub"]
        new_task = {
            "id": str(uuid.uuid4()),
            "title": task.title,
            "completed": False,
            "priority": task.priority,
            "due_date": task.due_date,
            "description": task.description,
            "user": user
        }
        tasks_db.append(new_task)
        return new_task
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.put("/tasks/{task_id}")
def update_task(task_id: str, task_update: TaskUpdate, credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user = payload["sub"]
        for t in tasks_db:
            if t["id"] == task_id and t["user"] == user:
                if task_update.title is not None:
                    t["title"] = task_update.title
                if task_update.completed is not None:
                    t["completed"] = task_update.completed
                if task_update.priority is not None:
                    t["priority"] = task_update.priority
                if task_update.due_date is not None:
                    t["due_date"] = task_update.due_date
                if task_update.description is not None:
                    t["description"] = task_update.description
                return t
        raise HTTPException(status_code=404, detail="Task not found")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.delete("/tasks/{task_id}")
def delete_task(task_id: str, credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user = payload["sub"]
        for i, t in enumerate(tasks_db):
            if t["id"] == task_id and t["user"] == user:
                tasks_db.pop(i)
                return {"message": "Task deleted"}
        raise HTTPException(status_code=404, detail="Task not found")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

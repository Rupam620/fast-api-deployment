import os
from datetime import datetime, timedelta
from typing import List

from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
import jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from openai import AzureOpenAI

# --- Azure Application Insights (APM) ---
from azure.monitor.opentelemetry import configure_azure_monitor
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

# এখানে আমরা Connection String টি বসাচ্ছি
configure_azure_monitor(
    connection_string="InstrumentationKey=0f7474fc-7c34-494c-bfae-07636574c4d2;IngestionEndpoint=https://eastus-8.in.applicationinsights.azure.com/;LiveEndpoint=https://eastus.livediagnostics.monitor.azure.com/;ApplicationId=d6a79a75-2ae4-4dc9-aaa6-afcb272d9094",
)

import models
import schemas
from database import SessionLocal, engine

# Create the database tables automatically
models.Base.metadata.create_all(bind=engine)

# Determine the root path dynamically if running inside Kubernetes behind Ingress prefix
root_path = ""
namespace_file = "/var/run/secrets/kubernetes.io/serviceaccount/namespace"
if os.path.exists(namespace_file):
    with open(namespace_file, "r") as f:
        namespace = f.read().strip()
        if namespace in ["dev", "uat"]:
            root_path = f"/{namespace}"

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Task Management API", root_path=root_path)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# FastAPI কে Application Insights এর সাথে কানেক্ট করে দেওয়া
FastAPIInstrumentor.instrument_app(app)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Security and Authentication Configuration ---
SECRET_KEY = os.getenv("JWT_SECRET", "super-secret-key-change-in-production-12345")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

import bcrypt

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_password_hash(password: str) -> str:
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(pwd_bytes, salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    pwd_bytes = plain_password.encode('utf-8')
    hashed_bytes = hashed_password.encode('utf-8')
    return bcrypt.checkpw(pwd_bytes, hashed_bytes)

def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = schemas.TokenData(username=username)
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = db.query(models.User).filter(models.User.username == token_data.username).first()
    if user is None:
        raise credentials_exception
    return user

# --- Azure OpenAI Setup ---
azure_endpoint = os.getenv("AZURE_OPENAI_ENDPOINT", "https://your-resource.openai.azure.com/")
openai_api_key = os.getenv("AZURE_OPENAI_KEY", "your-api-key")
deployment_name = os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-35-turbo")

openai_client = None
if openai_api_key != "your-api-key" and openai_api_key != "":
    openai_client = AzureOpenAI(
        azure_endpoint=azure_endpoint,
        api_key=openai_api_key,
        api_version="2024-02-15-preview"
    )

@app.get("/")
def root():
    return {"message": "Welcome to the Task Management API! Go to /docs for the Swagger UI."}

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "API is healthy and CI/CD Pipeline is working perfectly! 🚀"}

@app.get("/info")
def info():
    api_key = os.getenv("API_KEY", "Key not found in environment!")
    return {
        "feature": "Multi-Environment CI/CD with Azure Key Vault", 
        "version": "2.0", 
        "status": "Deployed via PR from dev branch to main!",
        "api_key": api_key
    }

@app.post("/tasks/", response_model=schemas.Task)
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db)):
    db_task = models.Task(title=task.title, description=task.description, completed=task.completed)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

@app.get("/tasks/", response_model=List[schemas.Task])
def read_tasks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    tasks = db.query(models.Task).offset(skip).limit(limit).all()
    return tasks

@app.get("/tasks/{task_id}", response_model=schemas.Task)
def read_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@app.put("/tasks/{task_id}", response_model=schemas.Task)
def update_task(task_id: int, task: schemas.TaskCreate, db: Session = Depends(get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if db_task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    
    db_task.title = task.title
    db_task.description = task.description
    db_task.completed = task.completed
    db.commit()
    db.refresh(db_task)
    return db_task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if db_task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(db_task)
    db.commit()
    return {"message": "Task deleted successfully"}

# --- User Auth Endpoints ---

@app.post("/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed_password = get_password_hash(user.password)
    new_user = models.User(username=user.username, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# --- Secure GenAI Chat Endpoint ---

@app.post("/chat", response_model=schemas.ChatResponse)
def chat(chat_req: schemas.ChatRequest, current_user: models.User = Depends(get_current_user)):
    if not openai_client:
        return schemas.ChatResponse(
            response=f"[Simulation Mode] Hi {current_user.username}! Azure OpenAI credentials not configured. Your prompt was: '{chat_req.prompt}'"
        )
    
    try:
        response = openai_client.chat.completions.create(
            model=deployment_name,
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": chat_req.prompt}
            ]
        )
        ai_response = response.choices[0].message.content
        return schemas.ChatResponse(response=ai_response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Azure OpenAI Error: {str(e)}")

import os
from fastapi import FastAPI, Depends, HTTPException # pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
from typing import List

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

# Create the database tables automatically (for SQLite)
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Task Management API")

# FastAPI কে Application Insights এর সাথে কানেক্ট করে দেওয়া
FastAPIInstrumentor.instrument_app(app)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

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

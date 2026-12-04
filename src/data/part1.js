const r = String.raw;
export default [
{ title:"Foundations", lead:"Understand what a backend does and why we pick FastAPI.",
 diagram:{title:"Request and response", flow:[["Client","Browser or mobile app"],["HTTP request","GET /students/1"],["API (FastAPI)","Checks and routes it"],["Database","Finds the row"],["JSON response","200 OK"]]},
 sections:[
 {h:"What is an API?",p:"An API is a set of rules that lets one program ask another for something. Think of a restaurant: you (client) tell the waiter (API), the kitchen (backend) cooks, and the waiter brings it back.",code:["HTTP",r`GET /students/1            -> "Give me student 1"
{"id": 1, "name": "Aman"}  <- JSON response, status 200`],
  table:[["HTTP method","Meaning","CRUD"],["POST","Send new data","Create"],["GET","Read data","Read"],["PUT / PATCH","Replace / partly change","Update"],["DELETE","Remove data","Delete"]]},
 {h:"Synchronous vs asynchronous",p:"Synchronous code waits for each task before starting the next. Asynchronous code can serve someone else while it waits. Async helps most with database, network and file waits.",code:["python",r`import asyncio

async def fetch_user():
    await asyncio.sleep(2)   # pretend this is a database call
    return "Aman"

print(asyncio.run(fetch_user()))`]},
 {h:"Why FastAPI?",table:[["","Flask","Django","FastAPI"],["Style","Minimal","Everything included","Modern, API-first"],["Validation","Add-on","Forms, serializers","Type hints"],["API docs","Add-on","Add-on","Automatic"],["Best for","Small apps","Full websites","APIs, microservices"]],tip:"None of them is bad. Django is excellent when you want a full website with an admin panel."}],
 quiz:[["What is an API?","A messenger between two programs that follows agreed rules."],["GET vs POST?","GET reads and should not change data. POST sends data in the body, usually to create."],["Is async always faster?","No. It helps with I/O waiting, not heavy CPU work."],["Why FastAPI over Flask?","Type-hint validation, automatic docs and first-class async."],["Why JSON?","Lightweight, readable and supported by every language."]]},
{ title:"Setup and first API", lead:"Install FastAPI and see your API alive in the browser.",
 diagram:{title:"From code to browser",flow:[["venv","Isolated packages"],["main.py","app = FastAPI()"],["fastapi dev","Runs the server"],["127.0.0.1:8000","JSON reply"],["/docs","Swagger UI"]]},
 sections:[
 {h:"Create the project",p:"A virtual environment keeps this project's packages separate from other projects.",code:["bash",r`mkdir student-crud && cd student-crud
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install "fastapi[standard]"`]},
 {h:"The Home API",code:["python · main.py",r`from fastapi import FastAPI

app = FastAPI(title="Student CRUD")

@app.get("/")
def home():
    return {"message": "Welcome to my first API"}`]},
 {h:"Run it",code:["bash","fastapi dev main.py"],table:[["Keyword","Meaning"],["FastAPI","The main class of the framework"],["app","Your application instance"],['@app.get("/")',"Decorator that registers a GET route"],["def home()","Path operation function"],["return {...}","Dict converted to JSON"],["/docs","Auto-generated Swagger UI"]],tip:"Use def for normal code. Use async def when you call awaitable things."}],
 quiz:[["What is a decorator?","A function that takes a function and adds behaviour, written with @."],["Why a virtual environment?","It isolates dependencies per project."],["How are docs generated?","FastAPI builds an OpenAPI schema from routes and type hints."],["What is a path operation function?","The function run for a matching path and method."],["What does auto-reload do?","Restarts the dev server on code changes. Not for production."]]},
{ title:"Routes, parameters, Pydantic", lead:"Take input from the client safely.",
 diagram:{title:"Validation gate",flow:[["Request","Path, query, body"],["Pydantic","Checks types"],["Valid","Your function runs"],["Invalid","422 error returned"]],branch:true},
 sections:[
 {h:"Path and query parameters",p:"A path parameter is part of the URL (/students/5). A query parameter comes after ? and filters or paginates.",code:["python · main.py",r`@app.get("/students/{student_id}")
def get_student(student_id: int):
    return {"student_id": student_id}

@app.get("/students")
def list_students(skip: int = 0, limit: int = 10):
    return {"skip": skip, "limit": limit}`]},
 {h:"Request body with Pydantic",code:["python · main.py",r`from pydantic import BaseModel, EmailStr

class StudentCreate(BaseModel):
    name: str
    email: EmailStr
    age: int | None = None

@app.post("/students", status_code=201)
def create_student(student: StudentCreate):
    return {"created": student}`],table:[["Keyword","Meaning"],["BaseModel","Adds validation and JSON conversion"],["int | None = None","Optional field"],["201","Created"],["422","Input did not match the schema"]],tip:"Pydantic schemas describe API data. SQLAlchemy models describe database rows."}],
 quiz:[["Path vs query parameter?","Path identifies a resource; query filters or modifies the result."],["What does Pydantic do?","Validates and converts data using type hints."],["Status for invalid input?","422."],["Why separate schemas from DB models?","To expose only safe fields and change the database freely."],["When 201?","When a new resource is created."]]},
{ title:"PostgreSQL and SQLAlchemy", lead:"Store data permanently and talk to it with Python classes.",
 diagram:{title:"How a query travels",flow:[["Route","Python function"],["Session","One unit of work"],["Model","Class = table"],["Engine","Connection pool"],["PostgreSQL","Rows on disk"]]},
 sections:[
 {h:"Install and create the database",p:"Install PostgreSQL first. SQLAlchemy is the ORM (maps classes to tables) and psycopg is the driver.",code:["bash",r`pip install sqlalchemy "psycopg[binary]"
createdb -U postgres studentdb`]},
 {h:"Connection",code:["python · database.py",r`import os
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:postgres@localhost:5432/studentdb",
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine, autoflush=False)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()`],tip:"Change the username and password in the URL to match your PostgreSQL. Never commit real passwords."},
 {h:"The table as a class",code:["python · models.py",r`from sqlalchemy.orm import Mapped, mapped_column
from database import Base

class Student(Base):
    __tablename__ = "students"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True, index=True)
    age: Mapped[int | None]`],table:[["Term","Meaning"],["Engine","Manages connections"],["Session","Tracks changes until commit"],["Primary key","Unique row id"],["Index","Makes lookups faster"]]}],
 quiz:[["What is an ORM?","A tool mapping classes and objects to tables and rows."],["Engine vs session?","Engine manages connections; a session is one unit of work."],["Why a unique constraint on email?","The database itself guarantees no duplicates."],["What does commit do?","Saves the transaction permanently."]]},
{ title:"Full CRUD", lead:"Create, read, update and delete students for real.",
 diagram:{title:"CRUD cycle",flow:[["POST","Create → 201"],["GET","Read → 200"],["PATCH","Update → 200"],["DELETE","Remove → 204"]]},
 sections:[
 {h:"Schemas",code:["python · schemas.py",r`from pydantic import BaseModel, ConfigDict, EmailStr

class StudentCreate(BaseModel):
    name: str
    email: EmailStr
    age: int | None = None

class StudentUpdate(BaseModel):
    name: str | None = None
    age: int | None = None

class StudentOut(StudentCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int`]},
 {h:"The complete API",p:"Replace main.py with this.",code:["python · main.py",r`from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

import models, schemas
from database import Base, engine, get_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)   # creates missing tables
    yield

app = FastAPI(title="Student CRUD", lifespan=lifespan)

def find_student(student_id: int, db: Session):
    student = db.get(models.Student, student_id)
    if student is None:
        raise HTTPException(404, "Student not found")
    return student

@app.post("/students", response_model=schemas.StudentOut, status_code=201)
def create_student(data: schemas.StudentCreate, db: Session = Depends(get_db)):
    query = select(models.Student).where(models.Student.email == data.email)
    if db.scalar(query):
        raise HTTPException(409, "Email already exists")
    student = models.Student(**data.model_dump())
    db.add(student)
    db.commit()
    db.refresh(student)
    return student

@app.get("/students", response_model=list[schemas.StudentOut])
def list_students(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    query = select(models.Student).order_by(models.Student.id)
    return db.scalars(query.offset(skip).limit(limit)).all()

@app.get("/students/{student_id}", response_model=schemas.StudentOut)
def get_student(student_id: int, db: Session = Depends(get_db)):
    return find_student(student_id, db)

@app.patch("/students/{student_id}", response_model=schemas.StudentOut)
def update_student(student_id: int, data: schemas.StudentUpdate,
                   db: Session = Depends(get_db)):
    student = find_student(student_id, db)
    changes = data.model_dump(exclude_unset=True, exclude_none=True)
    for key, value in changes.items():
        setattr(student, key, value)
    db.commit()
    db.refresh(student)
    return student

@app.delete("/students/{student_id}", status_code=204)
def delete_student(student_id: int, db: Session = Depends(get_db)):
    db.delete(find_student(student_id, db))
    db.commit()`],tip:"create_all does not alter existing tables. Real projects use Alembic migrations."}],
 quiz:[["PUT vs PATCH?","PUT replaces the whole resource; PATCH changes part."],["Why exclude_unset?","So fields the client did not send are not overwritten."],["What is response_model for?","It filters and validates output."],["When 409?","The request conflicts with existing data, such as a duplicate email."]]},
];

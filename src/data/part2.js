const r = String.raw;
const D = "$";
export default [
{ title:"Dependency injection", lead:"Write shared logic once and let FastAPI hand it to your routes.",
 diagram:{title:"Dependency chain",flow:[["Request","Arrives"],["get_db","Opens session"],["pagination","Reads skip, limit"],["Route","Receives both"],["Cleanup","Session closes"]]},
 sections:[
 {h:"Reusable dependencies",p:"A dependency is a function FastAPI runs before your route. Depends(get_db) already used one. Annotated gives it a short, reusable name.",code:["python · deps.py",r`from typing import Annotated
from fastapi import Depends, Query
from sqlalchemy.orm import Session
from database import get_db

DbDep = Annotated[Session, Depends(get_db)]

def pagination(skip: int = Query(0, ge=0),
               limit: int = Query(10, ge=1, le=100)):
    return {"skip": skip, "limit": limit}

PageDep = Annotated[dict, Depends(pagination)]`]},
 {h:"Use them in main.py",p:"Replace the old list_students route.",code:["python · main.py",r`from deps import DbDep, PageDep

@app.get("/students", response_model=list[schemas.StudentOut])
def list_students(db: DbDep, page: PageDep):
    query = select(models.Student).order_by(models.Student.id)
    return db.scalars(query.offset(page["skip"]).limit(page["limit"])).all()`],tip:"yield dependencies run setup before yield and cleanup after. Tests can swap any dependency."}],
 quiz:[["What is dependency injection?","A function receives what it needs instead of creating it."],["Why yield in get_db?","To guarantee cleanup after use."],["Benefit for testing?","dependency_overrides can replace the real database."]]},
{ title:"Password hashing and authentication", lead:"Register users without ever storing a plain password.",
 diagram:{title:"Register and verify",flow:[["Password","Typed by user"],["Argon2 + salt","One-way hash"],["users table","Stores hash only"],["Login","Verify against hash"]]},
 sections:[
 {h:"Install and add a User model",code:["bash",'pip install "pwdlib[argon2]"']},
 {h:"Model",code:["python · add to models.py",r`class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(unique=True, index=True)
    hashed_password: Mapped[str]`]},
 {h:"Hashing helpers",code:["python · security.py",r`from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()

def hash_password(password: str) -> str:
    return password_hash.hash(password)

def verify_password(password: str, hashed: str) -> bool:
    return password_hash.verify(password, hashed)`]},
 {h:"Register route",code:["python · auth.py",r`from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select

import models
from deps import DbDep
from security import hash_password

router = APIRouter(prefix="/auth", tags=["auth"])

class UserCreate(BaseModel):
    username: str = Field(min_length=3)
    password: str = Field(min_length=8)

@router.post("/register", status_code=201)
def register(data: UserCreate, db: DbDep):
    query = select(models.User).where(models.User.username == data.username)
    if db.scalar(query):
        raise HTTPException(409, "Username taken")
    user = models.User(username=data.username,
                       hashed_password=hash_password(data.password))
    db.add(user)
    db.commit()
    return {"username": user.username}`]},
 {h:"Plug in the router",code:["python · add to main.py",r`from auth import router as auth_router

app.include_router(auth_router)`],tip:"Hashing is one-way. Encryption can be reversed. Passwords must be hashed."}],
 quiz:[["Why not store plain passwords?","A leak would expose every account."],["What is a salt?","Random data making equal passwords hash differently."],["Authentication vs authorization?","Who you are versus what you may do."]]},
{ title:"JWT and protected routes", lead:"Log in once, then prove who you are with a signed token.",
 diagram:{title:"Token flow",flow:[["POST /auth/token","Username + password"],["Server","Verifies, signs JWT"],["Client","Keeps token"],["Authorization header","Bearer <token>"],["Protected route","Verifies signature"]]},
 sections:[
 {h:"Install and set a secret",code:["bash",r`pip install pyjwt
export SECRET_KEY=$(python -c "import secrets; print(secrets.token_hex(32))")`]},
 {h:"Create and check tokens",code:["python · tokens.py",r`import os
from datetime import datetime, timedelta, timezone
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import select

import models
from deps import DbDep

SECRET_KEY = os.environ["SECRET_KEY"]
ALGORITHM = "HS256"
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/token")

def create_token(username: str) -> str:
    expires = datetime.now(timezone.utc) + timedelta(minutes=30)
    return jwt.encode({"sub": username, "exp": expires}, SECRET_KEY, ALGORITHM)

def current_user(token: Annotated[str, Depends(oauth2_scheme)], db: DbDep):
    error = HTTPException(401, "Invalid token",
                          headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.InvalidTokenError:
        raise error
    query = select(models.User).where(models.User.username == payload.get("sub"))
    user = db.scalar(query)
    if user is None:
        raise error
    return user

UserDep = Annotated[models.User, Depends(current_user)]`]},
 {h:"Login route",code:["python · add to auth.py",r`from typing import Annotated
from fastapi import Depends
from fastapi.security import OAuth2PasswordRequestForm
from security import verify_password
from tokens import create_token

@router.post("/token")
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: DbDep):
    query = select(models.User).where(models.User.username == form.username)
    user = db.scalar(query)
    if not user or not verify_password(form.password, user.hashed_password):
        raise HTTPException(401, "Wrong username or password")
    return {"access_token": create_token(user.username), "token_type": "bearer"}`]},
 {h:"Protect write routes",p:"Add the dependency to create, update and delete.",code:["python · main.py",r`from fastapi import Depends
from tokens import current_user

@app.delete("/students/{student_id}", status_code=204,
            dependencies=[Depends(current_user)])
def delete_student(student_id: int, db: DbDep):
    db.delete(find_student(student_id, db))
    db.commit()`],tip:"A JWT is signed, not encrypted. Anyone can read its contents, so never put secrets inside."}],
 quiz:[["Three parts of a JWT?","Header, payload, signature."],["Why an expiry?","It limits the damage of a stolen token."],["401 vs 403?","401: not authenticated. 403: authenticated but not allowed."]]},
{ title:"Middleware and CORS", lead:"Run code around every request and let your frontend connect.",
 diagram:{title:"The onion",flow:[["Request","In"],["CORS","Checks origin"],["Timing","Starts clock"],["Route","Does work"],["Response","Back out through layers"]]},
 sections:[
 {h:"Middleware",code:["python · add to main.py",r`import time
from fastapi import Request
from fastapi.middleware.cors import CORSMiddleware

@app.middleware("http")
async def add_timing(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = f"{time.perf_counter() - start:.4f}"
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],   # your React dev server
    allow_methods=["*"],
    allow_headers=["*"],
)`]},
 {h:"Call it from React",code:["javascript",r`const res = await fetch("http://localhost:8000/students");
if (!res.ok) throw new Error(res.status);
const students = await res.json();`],tip:"CORS is enforced by browsers. It is not authentication."}],
 quiz:[["What is middleware?","Code running before and after every request."],["What is an origin?","Scheme, host and port together."],["What is a preflight?","An OPTIONS request the browser sends to ask permission."]]},
{ title:"Error handling and testing", lead:"Fail clearly, and prove your API works automatically.",
 diagram:{title:"Test setup",flow:[["pytest","Runs tests"],["TestClient","Fake requests"],["App","Your routes"],["Override get_db","In-memory SQLite"]]},
 sections:[
 {h:"A global error handler",code:["python · add to main.py",r`from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError

@app.exception_handler(IntegrityError)
def integrity_error(request: Request, exc: IntegrityError):
    return JSONResponse(status_code=409,
                        content={"detail": "Data conflicts with a record"})`]},
 {h:"Tests",code:["python · test_main.py",r`import os
os.environ.setdefault("SECRET_KEY", "test-secret-key-at-least-32-bytes-long")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from database import Base, get_db
from main import app

engine = create_engine("sqlite://", poolclass=StaticPool,
                       connect_args={"check_same_thread": False})
TestSession = sessionmaker(bind=engine)
Base.metadata.create_all(engine)

def override_db():
    with TestSession() as db:
        yield db

app.dependency_overrides[get_db] = override_db
client = TestClient(app)

def test_missing_student():
    assert client.get("/students/999").status_code == 404

def test_delete_needs_login():
    assert client.delete("/students/1").status_code == 401`]},
 {h:"Run",code:["bash",r`pip install pytest
pytest -q`]}],
 quiz:[["Why a separate test database?","Tests must not damage real data."],["What should you test?","Success, bad input, missing data and permission failures."],["Why not leak exception text?","It can reveal internal details to attackers."]]},
{ title:"Async database and background tasks", lead:"Handle waiting efficiently and push slow work after the response.",
 diagram:{title:"Respond first, work later",flow:[["Request","Create student"],["await DB","Others served meanwhile"],["Response 201","Sent to client"],["Background task","Welcome email"]]},
 sections:[
 {h:"Async session",code:["bash",'pip install "sqlalchemy[asyncio]"']},
 {h:"Async route",p:"The psycopg driver supports async too. Try this as a separate router while the rest stays synchronous.",code:["python · async_routes.py",r`from fastapi import APIRouter
from sqlalchemy import select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

import models, schemas
from database import DATABASE_URL

async_engine = create_async_engine(DATABASE_URL)
AsyncSessionLocal = async_sessionmaker(async_engine, expire_on_commit=False)
router = APIRouter(prefix="/async", tags=["async"])

@router.get("/students", response_model=list[schemas.StudentOut])
async def list_students():
    async with AsyncSessionLocal() as db:
        result = await db.scalars(select(models.Student))
        return result.all()`],tip:"On Windows, async psycopg needs the selector event loop. Never call blocking code inside async def."},
 {h:"Background tasks",code:["python · background.py",r`from fastapi import APIRouter, BackgroundTasks

router = APIRouter()

def send_welcome(email: str):
    print(f"Sending welcome email to {email}")

@router.post("/welcome")
def welcome(email: str, tasks: BackgroundTasks):
    tasks.add_task(send_welcome, email)
    return {"status": "queued"}`]},
 {h:"Register both",code:["python · add to main.py",r`import async_routes, background

app.include_router(async_routes.router)
app.include_router(background.router)`]}],
 quiz:[["When is async def harmful?","When it calls blocking code, which freezes the event loop."],["Limit of BackgroundTasks?","Tasks run in the same process and are lost if it dies. Use a queue for important jobs."],["What does await do?","Pauses the coroutine until the result is ready."]]},
{ title:"Microservices", lead:"Split one job into its own service and talk over HTTP.",
 diagram:{title:"Two services",flow:[["Client","One request"],["Student service","Port 8000, owns students"],["HTTP call","With timeout"],["Notification service","Port 8001, sends messages"]]},
 sections:[
 {h:"Notification service",code:["python · notifications/main.py",r`from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Notifications")

class Message(BaseModel):
    email: str
    text: str

@app.post("/notify", status_code=202)
def notify(message: Message):
    print(message.email, message.text)
    return {"accepted": True}`]},
 {h:"Call it safely",code:["python · notify_client.py",r`import logging
import os
import httpx

URL = os.getenv("NOTIFY_URL", "http://localhost:8001")

def notify(email: str, text: str):
    try:
        httpx.post(f"{URL}/notify", json={"email": email, "text": text},
                   timeout=3).raise_for_status()
    except httpx.HTTPError:
        logging.exception("Notification failed")`]},
 {h:"Use it",p:"In create_student, add a tasks: BackgroundTasks parameter, then after refresh:",code:["python",'tasks.add_task(notify, student.email, "Welcome!")'],tip:"Start with one well-organised app. Split only when teams or scaling needs require it."}],
 quiz:[["Monolith vs microservices?","One deployable app versus several independent services."],["Why timeouts?","So a slow service cannot hang yours."],["Main cost of microservices?","Network failures, data consistency and more operations work."]]},
{ title:"Docker and deployment", lead:"Package everything so it runs the same anywhere.",
 diagram:{title:"Compose stack",flow:[["docker compose up","One command"],["db","PostgreSQL + volume"],["api","Student service"],["notifications","Second service"]]},
 sections:[
 {h:"Requirements and image",code:["text · requirements.txt",r`fastapi[standard]
sqlalchemy[asyncio]
psycopg[binary]
pwdlib[argon2]
pyjwt
httpx`]},
 {h:"Dockerfile",code:["docker · Dockerfile",r`FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["fastapi", "run", "main.py", "--port", "8000"]`]},
 {h:"Compose",code:["yaml · compose.yaml",r`services:
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: ${D}{DB_PASSWORD}
      POSTGRES_DB: studentdb
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 10
  api:
    build: .
    ports: ["8000:8000"]
    environment:
      DATABASE_URL: postgresql+psycopg://postgres:${D}{DB_PASSWORD}@db:5432/studentdb
      SECRET_KEY: ${D}{SECRET_KEY}
      NOTIFY_URL: http://notifications:8001
    depends_on:
      db: {condition: service_healthy}
  notifications:
    build: .
    working_dir: /app/notifications
    command: fastapi run main.py --port 8001
volumes:
  pgdata:`]},
 {h:"Run",p:"Put DB_PASSWORD and SECRET_KEY in a .env file, and keep it out of Git and the image (.dockerignore).",code:["bash","docker compose up --build"],tip:"For production add HTTPS, migrations, logs and backups."}],
 quiz:[["Image vs container?","An image is the blueprint; a container is a running instance."],["Why copy requirements first?","Docker can cache the install layer."],["Why a volume?","Database data survives container replacement."]]},
];

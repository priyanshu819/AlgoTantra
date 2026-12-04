// term ~ meaning ~ useful case.  A term is shown under every code block that contains it.
const raw = `
import~Loads a module so you can use it~Reuse a library such as os or jwt
from~Picks specific names out of a module~from fastapi import FastAPI keeps code short
as~Gives a name to an import or a with block~with TestSession() as db
def~Defines a function~Group logic you call many times, like find_student
return~Sends a value back and ends the function~Return a dict that becomes JSON
async~Marks a function as a coroutine that can pause~Routes that wait on a database or another API
await~Pauses until an async result is ready~await call_next(request)
class~Defines a new type of object~Models and schemas
if~Runs code only when a condition is true~Raise 404 if a student is missing
for~Repeats code for each item~Apply every changed field
in~Loops over, or tests membership in, a collection~for key, value in changes.items()
not~Reverses true and false~if not user
or~True when either side is true~Wrong user or wrong password
is~Checks whether two things are the same object~if student is None
None~Python's "no value"~Optional fields such as age
True~Boolean yes~Mark a message as accepted
False~Boolean no~autoflush=False
try~Starts a block that might fail~Calling another service
except~Handles an error from try~Log a failed notification
finally~Always runs after try~Close the database session
raise~Throws an error on purpose~Stop the request with 401
with~Opens a resource and closes it automatically~Database sessions
yield~Hands out a value, then resumes later~Setup and cleanup in get_db
pass~Does nothing; fills an empty block~class Base with no extra code
assert~Fails if a condition is false~Check a status code in tests
print~Writes text to the console~Quick debugging
str~Text type~Names and emails
int~Whole number type~IDs; FastAPI converts and validates it
dict~Key-value collection type~Shared pagination values
list~Ordered collection type~list[schemas.StudentOut]
asyncio~Python's async library~Run coroutines in a script
sleep~Waits without blocking others~Imitate a slow database call
run~Runs a coroutine, or runs a program~asyncio.run(...) or docker compose
mkdir~Creates a folder~Start a new project
cd~Changes folder~Enter the project folder
&&~Runs the next command only if the first succeeds~mkdir then cd
python~Runs the Python interpreter~Execute scripts
venv~Creates a virtual environment~Isolate project packages
source~Runs a script in the current shell~Activate the virtual environment
activate~Switches the shell to the virtual environment~Do this before installing
pip~Python package installer~Add libraries
install~Downloads and adds packages~pip install fastapi
fastapi~The web framework and its command~Build and serve APIs
dev~Development server with auto-reload~While writing code
FastAPI~The application class~app = FastAPI()
app~Your application object~All routes and middleware attach to it
title~Name shown in the API docs~Identify the service at /docs
get~Reads data: GET route, request or lookup~List or fetch students
post~Creates data: POST route or request~Register or add a student
patch~Partial update route~Change only a student's age
delete~Removes data~Delete a student
home~Our function for the root path~Welcome or health message
message~A field or object carrying text~Simple JSON reply
student_id~Path parameter holding the student's id~/students/5
skip~How many rows to jump over~Pagination
limit~Maximum rows returned~Protect the server from huge replies
pydantic~Data validation library~Check incoming data
BaseModel~Parent class for schemas~Request and response shapes
EmailStr~Type that accepts only valid emails~Registration forms
status_code~HTTP status of the reply~201 created, 204 no content
os~Module for operating system features~Read environment variables
getenv~Reads an environment variable with a default~DATABASE_URL
environ~Dictionary of environment variables~Require SECRET_KEY
sqlalchemy~Database toolkit and ORM~Talk to PostgreSQL from Python
create_engine~Builds the database connection manager~One per application
sessionmaker~Factory that creates sessions~One session per request
DeclarativeBase~Root class for table models~Base.metadata knows all tables
engine~The connection pool object~Shared by sessions
SessionLocal~Our session factory~Used inside get_db
Session~One unit of database work~Add, query, commit
get_db~Our dependency that provides a session~Used by every database route
close~Releases the session~Avoid connection leaks
bind~Links a session factory to an engine~Choose which database
autoflush~Controls automatic sending of pending changes~Predictable writes
createdb~PostgreSQL command that makes a database~First-time setup
Mapped~Type hint for a mapped column~mapped_column fields
mapped_column~Configures a table column~Keys, indexes, uniqueness
__tablename__~Table name in the database~students, users
primary_key~Unique identifier column~Fetch by id
unique~Forbids duplicate values~Emails and usernames
index~Speeds up searching a column~Login by username
ConfigDict~Settings for a Pydantic model~Enable from_attributes
from_attributes~Lets a schema read object attributes~Return database objects directly
model_config~Where a model keeps its settings~ORM support
contextmanager~asynccontextmanager builds setup and cleanup blocks~Startup and shutdown
asynccontextmanager~Turns an async function into a context manager~FastAPI lifespan
lifespan~Code run at startup and shutdown~Create tables, open clients
create_all~Creates missing tables~Learning projects; use Alembic later
metadata~Registry of table definitions~Used by create_all
Depends~Asks FastAPI to run a dependency~Database sessions, authentication
HTTPException~Error that becomes an HTTP reply~404, 401, 409
select~Builds a SELECT query~Search rows
where~Filters a query~Find by email
scalar~Returns the first result value~Check if a user exists
scalars~Returns many result objects~List students
all~Collects every result into a list~Return a list
order_by~Sorts results~Stable pagination
offset~Skips rows in a query~Page two onwards
add~Stages a new object~Insert a row
commit~Saves the transaction~After insert, update, delete
refresh~Reloads an object from the database~Get the generated id
model_dump~Turns a schema into a dict~Build a database object
exclude_unset~Keeps only fields the client sent~PATCH updates
exclude_none~Drops null values~Avoid blanking required columns
setattr~Sets an attribute by name~Apply many changes in a loop
items~Gives key-value pairs of a dict~Loop over changes
response_model~Shape and filter of the output~Hide private fields
Annotated~Attaches extra information to a type~Reusable dependencies
typing~Module of type hint tools~Annotated
Query~Rules for a query parameter~ge=1, le=100
ge~Greater than or equal~No negative skip
le~Less than or equal~Cap the page size
pwdlib~Password hashing library~Store passwords safely
PasswordHash~Hashing helper class~recommended() picks Argon2
hash~Creates a one-way hash~At registration
verify~Compares a password with a hash~At login
APIRouter~Group of related routes~Split code into files
router~Our APIRouter object~Included into app
prefix~Path added before every route~/auth
tags~Heading used in the docs~Organise endpoints
include_router~Adds a router to the app~Plug in auth routes
Field~Extra rules for a schema field~min_length for passwords
min_length~Shortest allowed text~Strong enough passwords
export~Sets a shell environment variable~Provide secrets
secrets~Module for secure random values~Create keys
token_hex~Random hexadecimal string~SECRET_KEY
datetime~Date and time type~Token expiry
timedelta~A length of time~30 minutes
timezone~Time zone information~Use UTC
jwt~PyJWT library~Sign and read tokens
encode~Creates a signed token~After login
decode~Checks and reads a token~On protected routes
algorithms~Allowed signing methods~Reject forged algorithm choices
InvalidTokenError~Raised for a bad or expired token~Reply 401
OAuth2PasswordBearer~Reads the Bearer token from the header~Protected routes
OAuth2PasswordRequestForm~Reads username and password form data~Login endpoint
tokenUrl~Where clients get a token~Authorize button in docs
headers~Extra HTTP header values~WWW-Authenticate
dependencies~Dependencies run without passing a value~Require login on a route
Request~The incoming request object~Middleware and handlers
middleware~Code around every request~Timing and logging
call_next~Passes the request onwards~Inside middleware
perf_counter~Precise timer~Measure response time
add_middleware~Registers a middleware class~CORS
CORSMiddleware~Handles cross-origin rules~Let your React app call the API
allow_origins~Websites allowed to call~Your frontend address
allow_methods~Allowed HTTP methods~GET, POST
allow_headers~Allowed request headers~Authorization
const~JavaScript constant~Store a response
fetch~Browser request function~Call your API
throw~JavaScript way to raise an error~Handle failed requests
new~Creates a JavaScript object~new Error
Error~JavaScript error type~Report a status
json~Reads or sends JSON data~Request and reply bodies
JSONResponse~Builds a JSON reply by hand~Error handlers
IntegrityError~Database rule was broken~Duplicate values
exception_handler~Registers a global error handler~Consistent error replies
TestClient~Calls your app without a server~Automated tests
StaticPool~Reuses one connection~In-memory SQLite tests
connect_args~Extra driver options~SQLite threading setting
dependency_overrides~Swaps a dependency~Use a test database
setdefault~Sets a value only if missing~Test secrets
pytest~Test runner~pytest -q gives short output
create_async_engine~Async version of the engine~High-wait workloads
async_sessionmaker~Factory for async sessions~Async routes
expire_on_commit~Whether objects expire after commit~Keep data usable in async code
BackgroundTasks~Runs work after the reply~Welcome emails
add_task~Queues a background function~Notifications
logging~Standard logging module~Record failures
exception~Logs an error with its traceback~Inside except
httpx~HTTP client library~Call another service
timeout~Maximum waiting time~Avoid hanging requests
raise_for_status~Raises on 4xx and 5xx replies~Notice failed calls
HTTPError~Base error of httpx~Catch network and status errors
FROM~Base image of a Dockerfile~python:3.12-slim
WORKDIR~Folder used inside the image~/app
COPY~Copies files into the image~Add your code
RUN~Runs a command while building~Install packages
CMD~Default start command~Start the API
services~Containers in a compose file~db, api, notifications
image~Prebuilt container template~postgres:17
environment~Variables given to a container~Passwords and URLs
volumes~Storage that survives containers~Database data
healthcheck~Test that a service is ready~Wait for PostgreSQL
build~Builds an image from a folder~Your own code
ports~Maps host port to container port~8000:8000
depends_on~Start order between services~API after database
command~Overrides the start command~Run the second service
working_dir~Start folder in a container~notifications
docker~Container tool~Same setup on every machine
compose~Runs many containers together~docker compose up --build
requirements.txt~List of needed packages~Repeatable installs
sqlalchemy[asyncio]~Package with async extras~Needed for async sessions
pyjwt~Package name of PyJWT~Token support
bool~True or False type~Result of verify_password
interval~Time between health checks~Check every 5 seconds
retries~Attempts before marking unhealthy~Slow database startup
test~Command used by a healthcheck~pg_isready
condition~What must be true before starting~Wait for a healthy database
service_healthy~The healthcheck has passed~Start the API only then
-m~Runs a Python module as a program~python -m venv
--no-cache-dir~Tells pip not to keep downloads~Smaller images
fetch_user~Our example coroutine~Pretend database call
get_student~Our function that reads one student~Profile page
list_students~Our function that reads many students~Student table
create_student~Our function that adds a student~Admission form
update_student~Our function that edits a student~Correct a name
delete_student~Our function that removes a student~Remove a record
find_student~Our helper that fetches or raises 404~Reused by three routes
StudentCreate~Our schema for new students~Validate POST data
StudentUpdate~Our schema with optional fields~PATCH requests
StudentOut~Our schema for replies~Includes the id
Student~Our table model~One row per student
User~Our account table model~Login data
UserCreate~Our registration schema~Signup form
DbDep~Short name for the session dependency~Cleaner route signatures
pagination~Our dependency for skip and limit~Any list route
PageDep~Short name for pagination~Reuse in list routes
hash_password~Our helper that hashes~Registration
verify_password~Our helper that checks a password~Login
register~Our signup route~New accounts
login~Our route that issues tokens~Sign in
create_token~Our helper that signs a JWT~After login
current_user~Our dependency that identifies the caller~Protect routes
UserDep~Short name for current_user~Routes that need the user
add_timing~Our middleware function~Speed measurement
integrity_error~Our error handler~Return 409
override_db~Our test replacement for get_db~Isolated tests
test_missing_student~Our test for a 404~Prevent regressions
test_delete_needs_login~Our test for a 401~Check security
send_welcome~Our background function~Welcome email
welcome~Our route that queues the email~Fast reply
notify~Our function or route that sends a notice~Service-to-service call
Message~Our notification schema~Validate email and text
GET~HTTP method that reads~Fetch a student
`;
export default raw.trim().split("\n").map(l => l.split("~"));

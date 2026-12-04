// per chapter: [real use case, common mistake, practice task]
export default [
["A mobile app, a website and a partner company can all use one API.","Using GET to change data.","List five API calls a food delivery app might make and pick a method for each."],
["A health or welcome route confirms a deployed server is alive.","Installing packages without activating the virtual environment.","Add a GET /about route that returns your name."],
["Search pages use query parameters; signup forms use request bodies.","Trusting input without a type or schema.","Add a course field with a default value to StudentCreate."],
["Any app that must keep data after a restart needs a database.","Committing the real database password to Git.","Add a created_at column to a fresh practice table."],
["Admin panels, inventories and student portals are mostly CRUD.","Forgetting db.commit(), so nothing is saved.","Add GET /students?name= to filter by name."],
["One shared dependency can handle database access and permissions everywhere.","Opening a session by hand in each route and never closing it.","Write a dependency that reads a search term."],
["Every product with accounts needs safe password storage.","Returning hashed_password in a response.","Require passwords to contain at least 10 characters."],
["Mobile and React apps send a token with each request.","Hard-coding SECRET_KEY in the source.","Add GET /auth/me that returns the logged-in username."],
["A React frontend on another port needs CORS permission.","Allowing every origin in production.","Add a header named X-App with your app name."],
["Tests catch broken routes before your users do.","Testing only the successful path.","Write a test for invalid email input giving 422."],
["Sending email after signup should not delay the reply.","Calling time.sleep inside async def.","Log each new student in a background task."],
["Payments, notifications and search are often separate services.","Calling another service without a timeout.","Add a /health route to both services."],
["Deploy the same containers on your laptop and on a cloud server.","Baking the .env file into the image.","Add a .dockerignore listing .env and venv."]];

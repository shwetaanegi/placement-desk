Placement Desk
Placement Desk is my full-stack web development project for scheduling campus interviews. I wanted to connect the part a student sees in the browser with the Java and SQL behind a booking. The question that shaped the project was simple: what happens if two students click Book slot for the same interview?

Students can search by company or role, see available times in IST, and manage their reservations under My bookings. A placement coordinator can publish interviews and see who has booked each one. I also included a Practice page that matches keywords in a job description to a small bank of interview questions.
How a booking works
The React dashboard sends a request to the Spring Boot API. The server identifies the student from their session and asks MySQL to reserve the slot only if it is still available and the interview is in the future. Checking availability and updating the booking happen in the same SQL statement.

If two students request the last slot together, one request succeeds. The other receives 409 Conflict, and the dashboard refreshes its schedule. A separate database constraint prevents a student from booking two interviews with the same start time.

The booking logic is in [Slots.java](src/main/java/com/shweta/placement/Slots.java), and the database constraints are in [schema.sql](src/main/resources/schema.sql).
Run locally
The project uses React, Java 21, Spring Boot, MySQL and Docker Compose. With Docker Desktop running, open a terminal in the repository folder and run:
docker compose up --build
Open Placement Desk on localhost. Choose New student? Create an account to try the student dashboard. The first startup adds three fictional interviews. To publish another one, sign in from a private window with the local demo coordinator account.
Local demo username	Local demo password
coordinator	CampusDemo-Local21


To stop the app, press Ctrl+C and run docker compose down. The database volume keeps your bookings for the next session.
Check the booking flow
With the portal running and Node.js 18 or later installed, run this in a second terminal:
node test-booking.mjs
The test creates two student accounts and a new interview, then sends two booking requests at once. It checks for one successful reservation and one conflict. It also checks that only the student who owns the booking can cancel it, and that another student can reserve the freed slot. If you changed the local coordinator password, set COORDINATOR_PASSWORD in the test terminal as well.
Deployment configuration
The Dockerfile builds the frontend and backend together. To host the project on Railway, add a MySQL service and deploy the app from the repository root. Set these variables on the app service, adjusting the database service name if necessary.
DB_URL=jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}?allowPublicKeyRetrieval=true
DB_USER=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
COORDINATOR_PASSWORD=<your-private-deployment-password>
SERVER_SERVLET_SESSION_COOKIE_SECURE=true
Use an HTTPS domain and one app instance. Sign-in sessions live in app memory, while accounts and bookings are stored in MySQL.

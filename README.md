# Placement Desk

A campus interview portal built with React, Java 21, Spring Boot and MySQL. Students register, search the schedule, book or cancel future interviews, review their bookings, and get practice questions matched to a job description. Coordinators publish dated interviews and review candidate registrations. All interview times use India Standard Time.

## Run on Windows

Extract this ZIP into its own folder. In VS Code choose File > Open Folder and open the directory containing compose.yaml. Start Docker Desktop. In Terminal > New Terminal, run:

    docker compose up --build

Open http://localhost:8081 after the log says Started Portal. This edition uses a separate Compose project, database volume and port from the original starter. Use a different browser profile if you keep both portals open to avoid shared browser cookies.

Choose **New student? Create an account**. Pick a username of 3–32 letters, digits or underscores and a password of 8–128 characters. Three fictional slots are seeded on first startup. Local coordinator login: username **coordinator**, password **CampusDemo-Local21**. Publish a slot from a private window to keep the student and coordinator sessions separate.

## Demonstrate the project

1. Sign in as the coordinator, open Publish slot, and create a future interview.
2. Create two student accounts in separate browser profiles. Leave the same slot visible in both.
3. Book it as student A, then try as B. B sees a conflict and updated availability. A sees the reservation in My bookings. Cancel as A, then refresh and book as B.
4. In the coordinator schedule, see the booked student's username. The student API hides other candidates' names.
5. Open Practice as a student and paste "Java, Spring, REST, SQL". The app ranks curated questions by matching topic words. This is a deterministic baseline for a future ML experiment.

## Tests

Against the running local demo, run the following in a second terminal with Node 18+:

    node test-booking.mjs

The test creates two disposable student accounts and one future interview. It verifies access rules, sign-in, concurrent booking and cancellation through HTTP. For an overridden coordinator password, set COORDINATOR_PASSWORD in the terminal before running the test.

## How the booking works

React requests /api/slots. The Java server identifies the signed-in user from a session cookie. A booking request runs a conditional UPDATE on a future, unbooked interview. If two requests compete, only one updates the row. The other receives HTTP 409. A database unique constraint on (student_id, starts_at) also prevents the same student booking two interviews at the same start time. Cancellation checks the student's identity in the same update. Every booking stays in MySQL across app restarts. Sessions expire after 30 minutes of inactivity.

Files to explore later:
- ui/main.jsx — student and coordinator screens
- ui/practice.mjs — topic matching and ranking
- src/main/java/com/shweta/placement/Accounts.java — registration, password checks and session management
- src/main/java/com/shweta/placement/Slots.java — slot creation, availability, booking and cancellation
- src/main/resources/schema.sql — tables, constraints and sample data

## Deploy

1. Commit the contents of this project to a GitHub repository, with Dockerfile at the root. The default Compose credentials are only for local development.
2. Create a Railway project and add a MySQL service. Add an application service from the repository. Check your account's usage limits before creating services.
3. Set these variables in the app service (adjust MySQL to the database's actual service name):

       DB_URL=jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}?allowPublicKeyRetrieval=true
       DB_USER=${{MySQL.MYSQLUSER}}
       DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
       COORDINATOR_PASSWORD=<set a unique private password of 16–128 characters>
       SERVER_SERVLET_SESSION_COOKIE_SECURE=true

4. Deploy using the included Dockerfile and generate a public HTTPS domain. The app reads PORT from the hosting environment. Keep one app instance because sessions are held in app memory. Restarting the app signs users out but preserves stored data.
5. Open the HTTPS site in a fresh browser profile and repeat the demo before sharing the link. Use fictional placement information and demo accounts.

## Stop locally

Press Ctrl+C in the running terminal and run docker compose down. The named volume preserves accounts and interviews.

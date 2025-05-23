# Student Progress Dashboard - Back-End

Welcome to the **Student Progress Dashboard** back-end! This Node.js/Express server provides the API and data layer for the SPD project.

---

## 🚀 Quick Start (for Front-End Developers)

1. **Navigate to the back-end folder:**
   ```sh
   cd back-end
   ```
2. **Install dependencies:**
   ```sh
   npm install
   ```
3. **Start the server:**
   - For the first time (development mode):
     ```sh
     npm run dev
     ```
   - For subsequent runs (production mode):
     ```sh
     npm start
     ```
## 📖 Documentation & API Explorer
- Swagger (OpenAPI) Docs:
- When the server is running, view and interact with the full API documentation at:
- http://localhost:3000/api-docs <br> (Port may vary—see your .env configuration.)

The server will start on the port specified in your `.env` file (default: 3000).

---

## 📝 API & Data Structure

- See [data/README.md](data/README.md) for database setup and migration instructions.
- See [prisma/README.md](prisma/README.md) for Prisma schema and migration details.
- See [BackEnd-Design.md](BackEnd-Design.md) for API design and architecture.
- See [data/docs/README.md](data/docs/README.md) for ERD and data docs.

---

## 🔄 Git Workflow (Recommended)

```sh
# Create and switch to a new branch
  git switch -c your-feature-branch
# Do your coding changes here...
# Stage your changes
  git add .
# Commit your changes with a meaningful message
  git commit -m "Describe your changes here"
# Push your changes to your remote feature branch
  git push --set-upstream origin your-feature-branch
# Switch to the main branch to ensure it's up to date
  git switch main
  git pull origin main
# Now switch back to your working (feature) branch
  git switch your-feature-branch
# Merge the latest changes from main into your branch
  git merge main
# Check build status to ensure nothing is broken
  npm run build
# Switch back to the main branch
  git switch main
# Merge your feature branch into main
  git merge your-feature-branch
# Push final changes
  git push
```

---

## 🔗 API Endpoints (Summary)

- **Login:**
  - `POST /login` — Authenticate user, returns JWT and admin status.
- **Upload CSV:**
  - `POST /upload-csv` — Uploads and processes CSV files (attendance, grades, etc.).
- **Students:**
  - `GET /students` — List all students (optionally filter by course).
  - `GET /students/:id` — Get details for a specific student.
- **Courses:**
  - `GET /course-offerings` — List all course offerings for the user.
  - `GET /course-students/course/:courseOfferingCode` — Get all students in a course.
- **Attendance & Grades:**
  - See Swagger docs at `/api-docs` when server is running for full endpoint list.

---

## 📂 Project Structure

- `src/` — Main server code (controllers, routes, models, services, middleware)
- `data/` — SQLite database, SQL scripts, and data docs
- `prisma/` — Prisma schema and migrations

---

## 🛠️ Useful Scripts
- `npm run dev` — Start server in development mode (nodemon)
- `npm start` — Start server in production mode
- `npm run build` — (If applicable) Build for production

---

## 📄 License
See LICENSE file if present.

---

> For more details, see the internal README files linked above and the main [project README](../README.md).

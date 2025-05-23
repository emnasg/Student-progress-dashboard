# Student-Progress-Dashboard
Upstream Repository for the SPD Project

## Project Structure

This project is organized into two main parts:
- **back-end/**: Node.js/Express API server
- **front-end/**: React (Vite) client application

## Internal Documentation

- [Back-End README](back-end/README.md)
- [Back-End Data README](back-end/data/README.md)
- [Back-End Prisma README](back-end/prisma/README.md)
- [Front-End README](front-end/README.md)

## How to Use This Project

1. **Install dependencies**
   - For the back-end:
     ```sh
     cd back-end
     npm install
     ```
   - For the front-end:
     ```sh
     cd front-end
     npm install
     ```

2. **Run the back-end server**
   ```sh
   cd back-end
   npm run dev
   ```
   The server will start on the port specified in the environment variables (default: 3000).

3. **Run the front-end app**
   ```sh
   cd front-end
   npm run dev
   ```
   The app will be available at [http://localhost:5173](http://localhost:5173) by default.

4. **Database**
   - The SQLite database and schema are in `back-end/data/` and `back-end/prisma/`.
   - See [back-end/data/README.md](back-end/data/README.md) for details on database setup and migrations.

5. **API Documentation**
   - The back-end exposes Swagger docs at `/api-docs` when running.

6. **Project Details**
   - For more details on architecture, endpoints, and development, see the respective README files linked above.

---
## Edit the database
   - While the back-end is running
     - Open a new terminal
     - cd to the back-end
     - Run
       ```sh
       npx prisma studio
       ```
     - Edit at will
---

## Environment Variables

- Add the following to your `.env` file:
- Change the path of DATABASE_URL
- DATABASE_URL="file:<Your databse path goes here>"
- Remember to have one set of Double Quotes ("") and remove space after **(file:)**.
- Replace `/path/to/your/onedrive/folder` with the actual path to your OneDrive directory on your system.

## Useful Links
- [Back-End Design](back-end/BackEnd-Design.md)
- [Database ERD (drawio)](back-end/data/docs/erd_v3_April_28.drawio)

---

## Contributing
- Please see the internal READMEs for coding standards and contribution guidelines.

---

## License
- See LICENSE file if present.

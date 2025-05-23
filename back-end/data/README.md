# Welcome to back-end/data's README file

# Back-End Data Directory

This folder contains all database files, SQL scripts, and documentation for the Student Progress Dashboard back-end.

## Contents

- `database.db` — Main SQLite database file.
- `test-database.db` — Test database for development/testing.
- `init-db.sql` — SQL script to initialize the database schema.
- `reset-db.sql` — Script to reset the database to a clean state.
- `statements.sql` — Additional SQL statements or migrations.
- `docs/` — Data documentation and ERD diagrams.

## How to Use

### Initialize the Database

```powershell
# From the back-end/data directory:
sqlite3 database.db < init-db.sql
```

### Reset the Database

```powershell
sqlite3 database.db < reset-db.sql
```

### View/Edit the Database

You can use any SQLite client (e.g., DB Browser for SQLite) to open and inspect `database.db`.

## ERD and Data Docs

- See [`docs/README.md`](docs/README.md) for entity-relationship diagrams and further documentation.

## Notes

- The database is used by the Node.js/Express back-end.
- Do not commit sensitive data or production databases to version control.

---

> For more details, see the main [back-end README](../README.md).

// const express = require('express');
// const app = express();
// const PORT = 5000; // Or any port you prefer
// const sqlite3 = require('sqlite3').verbose(); // Import sqlite3

// // hello YASH
// app.use(express.json());

// // console.log("q"
// // Connect to the SQLite database (or create it if it doesn't exist)
// const db = new sqlite3.Database('./data/database.db', (err) => {
//     if (err) {
//         console.error("Error opening database:", err);
//     } else {
//         console.log("Connected to SQLite database.");
//     }
// });

// // Sample route
// app.get('/', (req, res) => {
//     const students = [
//         {
//             id: 1,
//             name: 'John Doe',
//             grade: 'A',
//             email: 'john.doe@example.com',
//             course: 'Mathematics',
//             enrollmentDate: '2023-09-01',
//             status: 'Active'
//         },
//         {
//             id: 2,
//             name: 'Jane Smith',
//             grade: 'B+',
//             email: 'jane.smith@example.com',
//             course: 'Physics',
//             enrollmentDate: '2023-09-02',
//             status: 'Active'
//         },
//         {
//             id: 3,
//             name: 'Alice Johnson',
//             grade: 'A-',
//             email: 'alice.johnson@example.com',
//             course: 'Chemistry',
//             enrollmentDate: '2023-09-03',
//             status: 'Active'
//         },
//         {
//             id: 4,
//             name: 'Bob Brown',
//             grade: 'B',
//             email: 'bob.brown@example.com',
//             course: 'Biology',
//             enrollmentDate: '2023-09-04',
//             status: 'Inactive'
//         },
//         {
//             id: 5,
//             name: 'Charlie Green',
//             grade: 'A',
//             email: 'charlie.green@example.com',
//             course: 'English Literature',
//             enrollmentDate: '2023-09-05',
//             status: 'Active'
//         },
//         {
//             id: 6,
//             name: 'Diana Prince',
//             grade: 'A+',
//             email: 'diana.prince@example.com',
//             course: 'History',
//             enrollmentDate: '2023-09-06',
//             status: 'Active'
//         },
//         {
//             id: 7,
//             name: 'Ethan Hunt',
//             grade: 'B-',
//             email: 'ethan.hunt@example.com',
//             course: 'Computer Science',
//             enrollmentDate: '2023-09-07',
//             status: 'Inactive'
//         },
//         {
//             id: 8,
//             name: 'Fiona Gallagher',
//             grade: 'C+',
//             email: 'fiona.gallagher@example.com',
//             course: 'Economics',
//             enrollmentDate: '2023-09-08',
//             status: 'Active'
//         },
//         {
//             id: 9,
//             name: 'George Martin',
//             grade: 'B+',
//             email: 'george.martin@example.com',
//             course: 'Political Science',
//             enrollmentDate: '2023-09-09',
//             status: 'Active'
//         },
//         {
//             id: 10,
//             name: 'Hannah Lee',
//             grade: 'A-',
//             email: 'hannah.lee@example.com',
//             course: 'Philosophy',
//             enrollmentDate: '2023-09-10',
//             status: 'Active'
//         }
//     ];

//     res.send({ students });
// });

// app.get('/test', (req, res) => {
//     res.json({ message: 'Hello from the server!' });
// });

// // Get All students from database
// app.get('/students', (req, res) => {
//     const sql = 'SELECT * FROM Student'; 
//     db.all(sql, [], (err, rows) => {
//         if (err) {
//             console.error(err);  // Log error
//             res.status(500).json({ error: 'Failed to fetch Students' });
//         }
//         res.json({ users: rows });
//     });
// });

// // Get all course offerings from database
// app.get('/course_offerings', (req, res) => {
//     const sql = 'SELECT * FROM Course_offering';
//     db.all(sql, [], (err, rows) => {
//         if (err) {
//             console.error(err);  // Log error
//             res.status(500).json({ error: 'Failed to fetch course offerings' });
//         } else {
//             res.json({ course_offerings: rows });
//         }
//     });
// });


// // Start server
// app.listen(PORT, () => {
//     console.log(`Server running on http://localhost:${PORT}`);
// });




const app = require('./app');
const PORT = process.env.PORT || 3000;

console.log('Database Location:- ', process.env.DATABASE_URL);

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
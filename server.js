const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'campusflow_secret_key_for_demo'; // In production, use environment variables!

// Middleware
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Parse JSON bodies
app.use(express.static(path.join(__dirname))); // Serve frontend files

// ==========================================
// DATABASE SETUP (SQLite)
// ==========================================
// Connect to SQLite database (creates the file if it doesn't exist)
const db = new sqlite3.Database('./campus.db', (err) => {
    if (err) {
        console.error('Error opening database', err);
    } else {
        console.log('Connected to SQLite database.');
        
        // Create Tables if they don't exist
        db.run(`CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            department TEXT,
            semester INTEGER
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            subject TEXT,
            due_date TEXT,
            description TEXT,
            status TEXT DEFAULT 'pending',
            FOREIGN KEY (student_id) REFERENCES students(id)
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS event_registrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            event_id INTEGER NOT NULL,
            FOREIGN KEY (student_id) REFERENCES students(id)
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS club_memberships (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            club_id INTEGER NOT NULL,
            FOREIGN KEY (student_id) REFERENCES students(id)
        )`);
    }
});

// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================
// Function to verify JWT token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token.' });
        req.user = user; // Add user info to request
        next();
    });
}

// ==========================================
// API ROUTES: AUTHENTICATION
// ==========================================

// Register a new student
app.post('/api/register', (req, res) => {
    const { name, email, password, department, semester } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    // In a real app, hash the password using bcrypt. Keeping it plain text for simplicity in demo.
    const sql = `INSERT INTO students (name, email, password, department, semester) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [name, email, password, department, semester], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE')) {
                return res.status(400).json({ error: 'Email already exists.' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: 'Registration successful!', studentId: this.lastID });
    });
});

// Login student
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    const sql = `SELECT * FROM students WHERE email = ? AND password = ?`;
    db.get(sql, [email, password], (err, student) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!student) return res.status(401).json({ error: 'Invalid email or password.' });

        // Generate JWT Token
        const token = jwt.sign(
            { id: student.id, name: student.name, email: student.email }, 
            SECRET_KEY, 
            { expiresIn: '2h' }
        );

        res.json({ 
            message: 'Login successful!', 
            token: token,
            student: { id: student.id, name: student.name, email: student.email, department: student.department, semester: student.semester }
        });
    });
});

// ==========================================
// API ROUTES: ASSIGNMENTS (Protected)
// ==========================================

// Get all assignments for the logged-in student
app.get('/api/assignments', authenticateToken, (req, res) => {
    const sql = `SELECT * FROM assignments WHERE student_id = ?`;
    db.all(sql, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add a new assignment
app.post('/api/assignments', authenticateToken, (req, res) => {
    const { title, subject, due_date, description } = req.body;
    const sql = `INSERT INTO assignments (student_id, title, subject, due_date, description) VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sql, [req.user.id, title, subject, due_date, description], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, title, subject, due_date, description, status: 'pending' });
    });
});

// Update assignment status
app.put('/api/assignments/:id', authenticateToken, (req, res) => {
    const { status } = req.body;
    const sql = `UPDATE assignments SET status = ? WHERE id = ? AND student_id = ?`;
    
    db.run(sql, [status, req.params.id, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Assignment not found or unauthorized.' });
        res.json({ message: 'Assignment updated successfully.' });
    });
});

// Delete an assignment
app.delete('/api/assignments/:id', authenticateToken, (req, res) => {
    const sql = `DELETE FROM assignments WHERE id = ? AND student_id = ?`;
    
    db.run(sql, [req.params.id, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Assignment not found or unauthorized.' });
        res.json({ message: 'Assignment deleted successfully.' });
    });
});

// ==========================================
// API ROUTES: EVENTS & CLUBS (Protected)
// ==========================================

// Get registered events
app.get('/api/events/registered', authenticateToken, (req, res) => {
    const sql = `SELECT event_id FROM event_registrations WHERE student_id = ?`;
    db.all(sql, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows.map(r => r.event_id));
    });
});

// Toggle event registration
app.post('/api/events/toggle', authenticateToken, (req, res) => {
    const { event_id } = req.body;
    
    // Check if already registered
    db.get(`SELECT id FROM event_registrations WHERE student_id = ? AND event_id = ?`, [req.user.id, event_id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (row) {
            // Unregister
            db.run(`DELETE FROM event_registrations WHERE id = ?`, [row.id], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ registered: false });
            });
        } else {
            // Register
            db.run(`INSERT INTO event_registrations (student_id, event_id) VALUES (?, ?)`, [req.user.id, event_id], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ registered: true });
            });
        }
    });
});

// Get joined clubs
app.get('/api/clubs/joined', authenticateToken, (req, res) => {
    const sql = `SELECT club_id FROM club_memberships WHERE student_id = ?`;
    db.all(sql, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows.map(r => r.club_id));
    });
});

// Toggle club membership
app.post('/api/clubs/toggle', authenticateToken, (req, res) => {
    const { club_id } = req.body;
    
    db.get(`SELECT id FROM club_memberships WHERE student_id = ? AND club_id = ?`, [req.user.id, club_id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (row) {
            // Leave club
            db.run(`DELETE FROM club_memberships WHERE id = ?`, [row.id], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ joined: false });
            });
        } else {
            // Join club
            db.run(`INSERT INTO club_memberships (student_id, club_id) VALUES (?, ?)`, [req.user.id, club_id], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ joined: true });
            });
        }
    });
});

// ==========================================
// API ROUTES: ADMIN (View whole database)
// ==========================================
app.get('/api/admin/db', (req, res) => {
    const dbState = {};
    
    db.serialize(() => {
        db.all("SELECT id, name, email, department, semester FROM students", (err, students) => {
            dbState.students = students || [];
            db.all("SELECT * FROM assignments", (err, assignments) => {
                dbState.assignments = assignments || [];
                db.all("SELECT * FROM event_registrations", (err, events) => {
                    dbState.events = events || [];
                    db.all("SELECT * FROM club_memberships", (err, clubs) => {
                        dbState.clubs = clubs || [];
                        res.json(dbState);
                    });
                });
            });
        });
    });
});

// Default route — redirect to login page
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 CampusFlow Server running at http://localhost:${PORT}`);
});

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./campus.db');

db.serialize(() => {
    console.log("=== STUDENTS TABLE ===");
    db.all("SELECT id, name, email, department, semester FROM students", [], (err, rows) => {
        if (err) console.error(err);
        else console.table(rows);
    });

    console.log("\n=== ASSIGNMENTS TABLE ===");
    db.all("SELECT * FROM assignments", [], (err, rows) => {
        if (err) console.error(err);
        else console.table(rows);
    });

    console.log("\n=== EVENT REGISTRATIONS ===");
    db.all("SELECT * FROM event_registrations", [], (err, rows) => {
        if (err) console.error(err);
        else console.table(rows);
    });

    console.log("\n=== CLUB MEMBERSHIPS ===");
    db.all("SELECT * FROM club_memberships", [], (err, rows) => {
        if (err) console.error(err);
        else console.table(rows);
    });
});

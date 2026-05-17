const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const db = new sqlite3.Database('./campus.db');

let markdownOutput = `# 🗄️ CampusFlow Database Viewer\n\n*Auto-generated snapshot of the SQLite database.*\n\n`;

function queryToMarkdown(title, query) {
    return new Promise((resolve, reject) => {
        db.all(query, [], (err, rows) => {
            if (err) {
                reject(err);
                return;
            }
            
            markdownOutput += `## ${title}\n`;
            
            if (rows.length === 0) {
                markdownOutput += `*(Table is empty)*\n\n`;
                resolve();
                return;
            }

            // Get headers
            const headers = Object.keys(rows[0]);
            markdownOutput += `| ${headers.join(' | ')} |\n`;
            markdownOutput += `| ${headers.map(() => '---').join(' | ')} |\n`;

            // Get rows
            rows.forEach(row => {
                const values = headers.map(h => row[h] !== null ? row[h] : 'NULL');
                markdownOutput += `| ${values.join(' | ')} |\n`;
            });
            
            markdownOutput += `\n`;
            resolve();
        });
    });
}

db.serialize(async () => {
    try {
        await queryToMarkdown("🎓 Students Table (`students`)", "SELECT id, name, email, department, semester FROM students");
        await queryToMarkdown("📝 Assignments Table (`assignments`)", "SELECT * FROM assignments");
        await queryToMarkdown("🎉 Event Registrations (`event_registrations`)", "SELECT * FROM event_registrations");
        await queryToMarkdown("🏛️ Club Memberships (`club_memberships`)", "SELECT * FROM club_memberships");
        
        fs.writeFileSync('./DATABASE_VIEW.md', markdownOutput);
        console.log("✅ Successfully exported database to DATABASE_VIEW.md!");
    } catch (e) {
        console.error("Error:", e);
    }
});

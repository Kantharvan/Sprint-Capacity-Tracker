
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3001;
const DB_FILE = path.join(__dirname, 'db.json');
// Assume build output is in 'dist' or 'build' folder in same directory
const BUILD_DIR = path.join(__dirname, 'dist'); 

// Initial Data Structure
const INITIAL_DB = {
  teams: [],
  sprints: [],
  entries: []
};

// Ensure DB file exists
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2));
  console.log('Created new database file: db.json');
}

const readDb = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return INITIAL_DB;
  }
};

const writeDb = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    return false;
  }
};

// Mime types for static files
const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // --- API ROUTES ---
  if (req.url.startsWith('/api')) {
      const getBody = () => new Promise((resolve) => {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => resolve(body ? JSON.parse(body) : {}));
      });

      if (req.method === 'GET' && req.url === '/api/data') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(readDb()));
        return;
      }

      if (req.method === 'POST') {
        getBody().then(payload => {
            const db = readDb();
            let success = false;

            if (req.url === '/api/saveTeam') {
                const idx = db.teams.findIndex(t => t.id === payload.id);
                if (idx >= 0) db.teams[idx] = payload; else db.teams.push(payload);
                success = true;
            } else if (req.url === '/api/deleteTeam') {
                db.teams = db.teams.filter(t => t.id !== payload.id);
                success = true;
            } else if (req.url === '/api/saveSprint') {
                const idx = db.sprints.findIndex(s => s.id === payload.id);
                if (idx >= 0) db.sprints[idx] = payload; else db.sprints.push(payload);
                success = true;
            } else if (req.url === '/api/deleteSprint') {
                db.sprints = db.sprints.filter(s => s.id !== payload.id);
                success = true;
            } else if (req.url === '/api/upsertEntry') {
                const idx = db.entries.findIndex(e => e.id === payload.id);
                if (idx >= 0) db.entries[idx] = payload; else db.entries.push(payload);
                success = true;
            }

            if (success) {
                writeDb(db);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true }));
            } else {
                res.writeHead(404);
                res.end(JSON.stringify({ error: 'Route not found' }));
            }
        });
        return;
      }
  }

  // --- STATIC FILE SERVING (Fallback) ---
  // If request is NOT api, try to serve file from BUILD_DIR (if it exists)
  // This is optional - you can just run "npm start" for dev and "node server.js" for data
  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`\n✅  Intranet Server running at http://localhost:${PORT}`);
  console.log(`    1. Ensure this computer is reachable on the network.`);
  console.log(`    2. Update LOCAL_SERVER_URL in dataService.ts to use this computer's IP.`);
  console.log(`    3. Run 'npm start' in another terminal to launch the UI.`);
});

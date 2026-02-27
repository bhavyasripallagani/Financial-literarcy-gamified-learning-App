server.js
/**
 * Dependency-Free Node.js Backend Server for FinEdu
 * Uses native `http` and `fs` modules to avoid npm limits in protected sandboxes.
 * 
 * Run with: node server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = 3000;
const DB_FILE = path.join(__dirname, 'users.json');

// Ensure db file exists
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

// Helper functions for mock database
function getUsers() {
    const data = fs.readFileSync(DB_FILE);
    return JSON.parse(data);
}

function saveUser(user) {
    const users = getUsers();
    users.push(user);
    fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
}

function hashPassword(password) {
    // Simple SHA256 hash for dependency-free backend mock
    return crypto.createHash('sha256').update(password).digest('hex');
}

function handleCors(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return true;
    }
    return false;
}

const server = http.createServer((req, res) => {
    // Handle CORS preflight
    if (handleCors(req, res)) return;

    // Body parser helper
    const parseBody = (callback) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                callback(JSON.parse(body || '{}'));
            } catch (e) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
    };

    // Route: Sign Up
    if (req.url === '/api/signup' && req.method === 'POST') {
        parseBody((data) => {
            const { name, email, password } = data;

            if (!name || !email || !password) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'All fields are required' }));
            }

            const users = getUsers();
            if (users.find(u => u.email === email)) {
                res.writeHead(409, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Email already exists' }));
            }

            const newUser = {
                id: crypto.randomUUID(),
                name,
                email,
                password: hashPassword(password),
                xp: 0,
                finCoins: 0
            };

            saveUser(newUser);

            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'User created successfully', user: { id: newUser.id, name: newUser.name, email: newUser.email } }));
        });
    }

    // Route: Login
    else if (req.url === '/api/login' && req.method === 'POST') {
        parseBody((data) => {
            const { email, password } = data;

            const users = getUsers();
            const user = users.find(u => u.email === email && u.password === hashPassword(password));

            if (!user) {
                res.writeHead(401, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Invalid credentials' }));
            }

            // Create a mock token
            const token = Buffer.from(`${user.id}:${user.email}`).toString('base64');

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                message: 'Login successful',
                token: token,
                user: { id: user.id, name: user.name, email: user.email }
            }));
        });
    }

    // Route Not Found
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Route not found' }));
    }
});

server.listen(PORT, () => {
    console.log(`🚀 FinEdu dependency-free Backend Server running at http://localhost:${PORT}`);
});
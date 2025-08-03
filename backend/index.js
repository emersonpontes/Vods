
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const sqlite3 = require('sqlite3').verbose();

const SECRET = "painelvod_secret";
const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./vod.db');
db.serialize(() => {
  db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT, password TEXT)");
  db.run("CREATE TABLE IF NOT EXISTS videos (id TEXT PRIMARY KEY, title TEXT, link TEXT)");
});

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  db.run("INSERT INTO users (username, password) VALUES (?, ?)", [username, hash]);
  res.json({ success: true });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
    if (err || !user) return res.status(401).json({ error: 'Usuário não encontrado.' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(403).json({ error: 'Senha incorreta.' });
    const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '12h' });
    res.json({ token });
  });
});

function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Token ausente' });
  try {
    const decoded = jwt.verify(auth.split(' ')[1], SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token inválido' });
  }
}

app.post('/videos', verifyToken, (req, res) => {
  const { id, title, link } = req.body;
  db.run("INSERT OR REPLACE INTO videos (id, title, link) VALUES (?, ?, ?)", [id, title, link]);
  res.json({ success: true });
});

app.get('/videos', verifyToken, (req, res) => {
  db.all("SELECT * FROM videos", [], (err, rows) => {
    res.json(rows);
  });
});

const PORT = 4000;
app.listen(PORT, () => console.log(`API online em http://localhost:${PORT}`));

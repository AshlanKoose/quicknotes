//phase 2-3
const express = require("express");
const cors = require("cors");

const app = express();

require("dotenv").config();
const db = require("./db");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

app.use(cors());
app.use(express.json());

app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (email, password) VALUES (?, ?)",
    [email, hashed],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send("User created");
    }
  );
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) return res.status(500).send(err);
      if (results.length === 0) return res.status(401).send("User not found");

      const user = results[0];

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) return res.status(401).send("Wrong password");

      const token = jwt.sign({ id: user.id }, "secret", {
        expiresIn: "1d",
      });

      res.json({ token });
    }
  );
});

app.get("/", (req, res) => {
  res.send("API is running");
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});

function auth(req, res, next) {
  const token = req.headers.authorization;

  if (!token) return res.status(401).send("No token");

  try {
    const decoded = jwt.verify(token, "secret");
    req.user = decoded;
    next();
  } catch {
    res.status(401).send("Invalid token");
  }
}
//phase 4
app.get("/notes", auth, (req, res) => {
  db.query(
    "SELECT * FROM notes WHERE user_id = ?",
    [req.user.id],
    (err, results) => {
      res.json(results);
    }
  );
});

app.post("/notes", auth, (req, res) => {
  const { title, body } = req.body;

  db.query(
    "INSERT INTO notes (user_id, title, body) VALUES (?, ?, ?)",
    [req.user.id, title, body],
    () => res.send("Created")
  );
});

app.put("/notes/:id", auth, (req, res) => {
  const { title, body } = req.body;

  db.query(
    "UPDATE notes SET title=?, body=? WHERE id=? AND user_id=?",
    [title, body, req.params.id, req.user.id],
    () => res.send("Updated")
  );
});

app.delete("/notes/:id", auth, (req, res) => {
  db.query(
    "DELETE FROM notes WHERE id=? AND user_id=?",
    [req.params.id, req.user.id],
    () => res.send("Deleted")
  );
});
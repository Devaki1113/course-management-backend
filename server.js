const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());
app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  db.run(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, hashedPassword],
    function (err) {
      if (err) {
        return res.status(400).json({ message: "Email already exists" });
      }
      res.json({ message: "User registered" });
    }
  );
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, user) => {
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ id: user.id }, "secretkey", {
        expiresIn: "1h",
      });

      res.json({ token });
    }
  );
});
app.post("/api/courses", (req, res) => {
  const { courseName, description, instructor } = req.body;

  db.run(
    "INSERT INTO courses (courseName, description, instructor) VALUES (?, ?, ?)",
    [courseName, description, instructor],
    function () {
      res.json({ id: this.lastID });
    }
  );
});
app.get("/api/courses", (req, res) => {
  db.all("SELECT * FROM courses", [], (err, rows) => {
    res.json(rows);
  });
});
app.put("/api/courses/:id", (req, res) => {
  const { courseName, description, instructor } = req.body;

  db.run(
    "UPDATE courses SET courseName=?, description=?, instructor=? WHERE id=?",
    [courseName, description, instructor, req.params.id],
    () => res.json({ message: "Updated" })
  );
});
app.delete("/api/courses/:id", (req, res) => {
  db.run(
    "DELETE FROM courses WHERE id=?",
    [req.params.id],
    () => res.json({ message: "Deleted" })
  );
});
app.listen(5000, () => {
  console.log("Server running on port 5000");
});

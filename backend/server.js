const express = require("express");
const cors = require("cors");
const axios = require("axios");
const db = require("./db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const app = express();
const SECRET = "mysecretkey"; // later move to env
app.use(cors());
app.use(express.json());

// =======================
// AUTH - SIGNUP
// =======================
app.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (email, password) VALUES (?, ?)",
    [email, hashed],
    (err) => {
      if (err) {
        return res.status(400).json({ error: "User exists" });
      }
      res.json({ message: "User created" });
    }
  );
});


// =======================
// AUTH - LOGIN
// =======================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (results.length === 0) {
        return res.status(400).json({ error: "User not found" });
      }

      const user = results[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.status(400).json({ error: "Wrong password" });
      }

      const token = jwt.sign({ id: user.id }, SECRET);

      res.json({ token });
    }
  );
});

function auth(req, res, next) {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ error: "No token" });
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}
// =======================
// SUBMIT COMPLAINT
// =======================
app.post("/complaint", auth, async (req, res) => {
  try {
    const { hotel, room, description } = req.body;

    // 🔹 VALIDATION
    if (!hotel || !description) {
      return res.status(400).json({
        error: "Hotel and description are required",
      });
    }

    if (!room || !/^\d{1,3}$/.test(room)) {
      return res.status(400).json({
        error: "Invalid room number (1–3 digits only)",
      });
    }

    // 🔹 CALL ML SERVICE
    const mlRes = await axios.post("https://ml-service.onrender.com/analyze", {
      text: description,
    });

    const { category, priority, sentiment } = mlRes.data;

    // 🔹 INSERT INTO DATABASE
    const query = `
      INSERT INTO complaints 
      (hotel, room, description, category, priority, sentiment) 
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
      query,
      [hotel, room, description, category, priority, sentiment],
      (err, result) => {
        if (err) {
          console.error("DB Insert Error:", err);
          return res.status(500).json({
            error: "Database insert failed",
          });
        }

        // 🔹 RESPONSE
        res.json({
          id: result.insertId,
          hotel,
          room,
          description,
          category,
          priority,
          sentiment,
        });
      }
    );

  } catch (error) {
    console.error("ERROR:", error.message);

    if (error.code === "ECONNREFUSED") {
      return res.status(500).json({
        error: "ML service not running",
      });
    }

    res.status(500).json({
      error: "Server error while processing complaint",
    });
  }
});

// =======================
// GET ALL COMPLAINTS
// =======================
app.get("/complaints", (req, res) => {
  db.query("SELECT * FROM complaints", (err, results) => {
    if (err) {
      console.error("DB Fetch Error:", err);
      return res.status(500).json({
        error: "Database fetch failed",
      });
    }

    res.json(results);
  });
});

// =======================
// SERVER START
// =======================
app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
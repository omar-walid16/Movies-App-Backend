import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";

const app = express();
app.use(cors());
app.use(express.json());

// Fake users (للتجربة فقط)
// بعدين ممكن تربط بـ MongoDB أو MySQL
let users = [];
let sessions = {};

// مفتاح سري (خليه في متغير بيئة بجدية)
const JWT_SECRET = "your-secret-key";

// Register
app.post("/api/auth/register", (req, res) => {
  const { firstName, secondName, age, email, password } = req.body;

  // check if user exists
  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: "User already registered" });
  }

  const newUser = { id: users.length + 1, firstName, secondName, age, email, password };
  users.push(newUser);

  res.json({ message: "success", userId: newUser.id });
});

// Login (تم التعديل فقط هنا)
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  // إنشاء JWT حقيقي
  const token = jwt.sign(
    { id: user.id, email: user.email }, // payload
    JWT_SECRET,                         // secret key
    { expiresIn: "1h" }                 // token expiry
  );

  res.json({ token, message: "Login successful" });
});

// Logout
app.post("/api/auth/logout", (req, res) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];
  if (sessions[token]) {
    delete sessions[token];
    return res.json({ message: "Logged out successfully" });
  }

  res.status(401).json({ message: "Invalid token" });
});

// Test route
app.get("/api/test", (req, res) => {
  res.json({ message: "API is working!" });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000/api");
});
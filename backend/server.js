const express = require("express");
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync("employees.db");
db.exec(`CREATE TABLE IF NOT EXISTS employees(
  _id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, phone TEXT,
  department TEXT, salary REAL, joiningDate TEXT)`);

const app = express();
app.use(express.json());
const keys = ["name", "email", "phone", "department", "salary", "joiningDate"];

app.post("/api/employees", (req, res) => {
  const v = keys.map((k) => String(req.body?.[k] ?? "").trim());
  v[1] = v[1].toLowerCase();
  const errors = {};
  keys.forEach((k, i) => { if (!v[i]) errors[k] = "Required"; });
  if (!/^\S+@\S+\.\S+$/.test(v[1])) errors.email = "Invalid email";
  if (!/^\d{10}$/.test(v[2])) errors.phone = "10 digits required";
  if (!(Number(v[4]) >= 0)) errors.salary = "Invalid salary";
  if (Object.keys(errors).length)
    return res.status(400).json({ message: "Please fix the errors", errors });
  try {
    db.prepare(`INSERT INTO employees(${keys}) VALUES(?,?,?,?,?,?)`).run(...v);
    res.status(201).json({ message: "Employee saved successfully" });
  } catch (e) {
    if (!e.message.includes("UNIQUE")) throw e;
    res.status(409).json({ message: "Email already exists" });
  }
});

app.get("/api/employees", (req, res) => {
  res.json({ data: db.prepare("SELECT * FROM employees ORDER BY _id DESC").all() });
});

app.delete("/api/employees/:id", (req, res) => {
  const r = db.prepare("DELETE FROM employees WHERE _id=?").run(req.params.id);
  res.status(r.changes ? 200 : 404).json({ message: r.changes ? "Deleted" : "Not found" });
});

app.listen(8080, () => console.log("API running on http://localhost:8080"));
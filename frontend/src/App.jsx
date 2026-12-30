import { useEffect, useState } from "react";

const emptyForm = {
  name: "", email: "", phone: "", department: "", salary: "", joiningDate: "",
};

const fields = [
  ["name", "Name", "text"],
  ["email", "Email", "email"],
  ["phone", "Phone (10 digits)", "tel"],
  ["salary", "Salary", "number"],
  ["joiningDate", "Joining Date", "date"],
];

// REST API call + response handling ek hi jagah
async function api(url, options) {
  const res = await fetch(url, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw { message: body.message || "Server not reachable", errors: body.errors };
  return body;
}

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [employees, setEmployees] = useState([]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadEmployees() {
    try {
      const body = await api("/api/employees");
      setEmployees(body.data);
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => { loadEmployees(); }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage("");
    try {
      const body = await api("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setMessage(body.message);
      setForm(emptyForm);
      await loadEmployees();
    } catch (err) {
      setMessage(err.message);
      setErrors(err.errors || {});
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this employee?")) return;
    try {
      const body = await api(`/api/employees/${id}`, { method: "DELETE" });
      setMessage(body.message);
      await loadEmployees();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <main>
      <h1>Employee Form</h1>

      <form onSubmit={handleSubmit}>
        {fields.map(([key, label, type]) => (
          <label key={key}>
            {label}
            <input name={key} type={type} value={form[key]} onChange={handleChange} required />
            {errors[key] && <small>{errors[key]}</small>}
          </label>
        ))}

        <label>
          Department
          <select name="department" value={form.department} onChange={handleChange} required>
            <option value="">Select</option>
            <option>HR</option>
            <option>IT</option>
            <option>Finance</option>
            <option>Sales</option>
          </select>
          {errors.department && <small>{errors.department}</small>}
        </label>

        <button disabled={saving}>{saving ? "Saving..." : "Save Employee"}</button>
      </form>

      {message && <p role="status">{message}</p>}

      <h2>Employees</h2>
      <div className="table">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Dept</th><th>Salary</th><th>Joined</th><th></th></tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp._id}>
                <td>{emp.name}</td>
                <td>{emp.email}</td>
                <td>{emp.phone}</td>
                <td>{emp.department}</td>
                <td>{emp.salary}</td>
                <td>{emp.joiningDate.slice(0, 10)}</td>
                <td><button onClick={() => handleDelete(emp._id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

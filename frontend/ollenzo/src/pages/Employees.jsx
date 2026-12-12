import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Employees/Employees.css";
import { Users, UserCheck, Banknote, Plus, X, Eye } from "lucide-react";
import EmployeeDetail from "../components/Employees/EmployeeDetail.jsx"; // Import the modal

export default function Employees() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Selected Employee for Detail View
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Form State for New Employee
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("Service");
  const [jobTitle, setJobTitle] = useState("");
  const [baseSalary, setBaseSalary] = useState("");
  const [error, setError] = useState("");

  const fetchEmployees = async () => {
    try {
      const res = await api.get("/employees");
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/employees", {
        name, phone, department, jobTitle, baseSalary: Number(baseSalary)
      });
      setIsModalOpen(false);
      setName(""); setPhone(""); setJobTitle(""); setBaseSalary("");
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add employee");
    }
  };

  if (loading) return <div className="employee-container"><div className="skeleton" style={{ height: "200px" }}></div></div>;

  return (
    <div className="employee-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">Employee & Staff</h1>
          <p className="welcome-desc">Manage your team, roles, and base salaries.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {/* KPIs */}
      <div className="employee-kpi-grid">
        {/* ... (Keep your existing KPIs) ... */}
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Employees</span>
            <Users size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">{data.stats.totalEmployees}</div>
          <div className="kpi-change">Registered in system</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Active Employees</span>
            <UserCheck size={20} color="var(--color-success)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-success)" }}>
            {data.stats.activeEmployees}
          </div>
          <div className="kpi-change">Currently working</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Monthly Payroll</span>
            <Banknote size={20} color="var(--color-primary)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-primary)" }}>
            Rs. {data.stats.totalSalary.toLocaleString()}
          </div>
          <div className="kpi-change">Active base salaries</div>
        </div>
      </div>

      {/* Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Staff Directory</h2>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="employee-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Job Title</th>
                <th>Phone</th>
                <th>Base Salary</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.employees.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
                    No employees found. Add your first staff member.
                  </td>
                </tr>
              ) : (
                data.employees.map((emp) => {
                  let badgeClass = "status-active";
                  if (emp.status === "On Leave") badgeClass = "status-leave";
                  if (emp.status === "Resigned" || emp.status === "Suspended") badgeClass = "status-inactive";

                  return (
                    <tr key={emp._id} style={{ cursor: "pointer" }} onClick={() => setSelectedEmployee(emp)}>
                      <td style={{ fontWeight: 500 }}>{emp.name}</td>
                      <td>{emp.department}</td>
                      <td>{emp.jobTitle}</td>
                      <td>{emp.phone}</td>
                      <td style={{ fontWeight: 600 }}>Rs. {emp.baseSalary.toLocaleString()}</td>
                      <td>
                        <span className={`status-pill ${badgeClass}`}>{emp.status}</span>
                      </td>
                      <td>
                        <button style={{ background: "none", border: "none", color: "var(--color-primary)", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
                          <Eye size={16} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          {/* ... (Keep your existing Add Employee Modal code) ... */}
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Add New Employee</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>
            {error && <div className="login-error">{error}</div>}
            <form onSubmit={handleAddEmployee} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="input-group">
                <label>Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Ali Khan" />
              </div>
              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Phone Number</label>
                  <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="0300 1234567" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Job Title</label>
                  <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} required placeholder="e.g. Head Waiter" />
                </div>
              </div>
              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Department</label>
                  <select value={department} onChange={(e) => setDepartment(e.target.value)} style={{ width: "100%", padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--color-border)" }}>
                    <option value="Management">Management</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Service">Service / Waiters</option>
                    <option value="Cashier">Cashier</option>
                    <option value="Cleaning">Cleaning</option>
                  </select>
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Base Salary (PKR)</label>
                  <input type="number" value={baseSalary} onChange={(e) => setBaseSalary(e.target.value)} required min="0" placeholder="e.g. 45000" />
                </div>
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: "16px", justifyContent: "center" }}>
                Save Employee
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedEmployee && (
        <EmployeeDetail 
          employee={selectedEmployee} 
          onClose={() => setSelectedEmployee(null)} 
          onRefresh={fetchEmployees} 
        />
      )}
    </div>
  );
}
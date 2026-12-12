import { useState } from "react";
import { X, Calendar, Banknote, Clock, CheckCircle, XCircle } from "lucide-react";
import api from "../../api/axios.js";

export default function EmployeeDetail({ employee, onClose, onRefresh }) {
  const [activeTab, setActiveTab] = useState("attendance");
  const [isLoggingAttendance, setIsLoggingAttendance] = useState(false);
  const [attendanceData, setAttendanceData] = useState({
    date: new Date().toISOString().split('T')[0],
    status: "Present",
    checkIn: "09:00",
    checkOut: "17:00",
    notes: ""
  });

  const handleLogAttendance = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/employees/${employee._id}/attendance`, attendanceData);
      setIsLoggingAttendance(false);
      onRefresh(); // Refresh parent data
      alert("Attendance logged successfully!");
    } catch (err) {
      alert("Failed to log attendance: " + err.message);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1100 }}>
      <div className="modal-content" style={{ maxWidth: "700px", padding: 0, overflow: "hidden", display: "flex", flexDirection: "column", maxHeight: "90vh" }}>
        
        {/* Header */}
        <div style={{ background: "var(--color-primary-deep)", padding: "24px", color: "white", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "24px", marginBottom: "4px" }}>{employee.name}</h2>
            <p style={{ opacity: 0.8, fontSize: "14px" }}>{employee.jobTitle} • {employee.department}</p>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%", padding: "8px", cursor: "pointer", color: "white" }}>
            <X size={20} />
          </button>
        </div>

        {/* Quick Stats */}
        <div style={{ display: "flex", borderBottom: "1px solid var(--color-border)" }}>
          <div style={{ flex: 1, padding: "16px", textAlign: "center", borderRight: "1px solid var(--color-border)" }}>
            <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginBottom: "4px" }}>Base Salary</p>
            <p style={{ fontWeight: 700, color: "var(--color-primary)" }}>Rs. {employee.baseSalary.toLocaleString()}</p>
          </div>
          <div style={{ flex: 1, padding: "16px", textAlign: "center", borderRight: "1px solid var(--color-border)" }}>
            <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginBottom: "4px" }}>Joined On</p>
            <p style={{ fontWeight: 600 }}>{new Date(employee.joiningDate).toLocaleDateString('en-GB')}</p>
          </div>
          <div style={{ flex: 1, padding: "16px", textAlign: "center" }}>
            <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginBottom: "4px" }}>Status</p>
            <span className={`status-pill ${employee.status === "Active" ? "status-active" : "status-inactive"}`}>{employee.status}</span>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "1px solid var(--color-border)" }}>
          <button onClick={() => setActiveTab("attendance")} style={{ flex: 1, padding: "16px", background: "none", border: "none", borderBottom: activeTab === "attendance" ? "2px solid var(--color-primary)" : "none", fontWeight: 600, color: activeTab === "attendance" ? "var(--color-primary)" : "var(--color-text-muted)", cursor: "pointer" }}>Attendance</button>
          <button onClick={() => setActiveTab("performance")} style={{ flex: 1, padding: "16px", background: "none", border: "none", borderBottom: activeTab === "performance" ? "2px solid var(--color-primary)" : "none", fontWeight: 600, color: activeTab === "performance" ? "var(--color-primary)" : "var(--color-text-muted)", cursor: "pointer" }}>Performance</button>
          <button onClick={() => setActiveTab("payroll")} style={{ flex: 1, padding: "16px", background: "none", border: "none", borderBottom: activeTab === "payroll" ? "2px solid var(--color-primary)" : "none", fontWeight: 600, color: activeTab === "payroll" ? "var(--color-primary)" : "var(--color-text-muted)", cursor: "pointer" }}>Payroll</button>
        </div>

        {/* Content Area */}
        <div style={{ padding: "24px", overflowY: "auto", flex: 1 }}>
          
          {/* ATTENDANCE TAB */}
          {activeTab === "attendance" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ fontWeight: 600 }}>Recent Attendance</h3>
                <button onClick={() => setIsLoggingAttendance(!isLoggingAttendance)} className="btn-primary" style={{ padding: "6px 12px", fontSize: "13px" }}>
                  {isLoggingAttendance ? "Cancel" : "Log Attendance"}
                </button>
              </div>

              {isLoggingAttendance && (
                <form onSubmit={handleLogAttendance} style={{ background: "var(--color-bg-secondary)", padding: "16px", borderRadius: "8px", marginBottom: "16px" }}>
                  <div style={{ display: "flex", gap: "12px", marginBottom: "12px" }}>
                    <input type="date" value={attendanceData.date} onChange={e => setAttendanceData({...attendanceData, date: e.target.value})} required style={{ flex: 1, padding: "8px" }} />
                    <select value={attendanceData.status} onChange={e => setAttendanceData({...attendanceData, status: e.target.value})} style={{ flex: 1, padding: "8px" }}>
                      <option value="Present">Present</option>
                      <option value="Absent">Absent</option>
                      <option value="Late">Late</option>
                      <option value="Half Day">Half Day</option>
                      <option value="Leave">Leave</option>
                    </select>
                  </div>
                  <div style={{ display: "flex", gap: "12px", marginBottom: "12px" }}>
                    <input type="time" value={attendanceData.checkIn} onChange={e => setAttendanceData({...attendanceData, checkIn: e.target.value})} style={{ flex: 1, padding: "8px" }} />
                    <input type="time" value={attendanceData.checkOut} onChange={e => setAttendanceData({...attendanceData, checkOut: e.target.value})} style={{ flex: 1, padding: "8px" }} />
                  </div>
                  <button type="submit" className="btn-primary" style={{ width: "100%", padding: "8px" }}>Save Record</button>
                </form>
              )}

              {employee.attendance.length === 0 ? (
                <p style={{ textAlign: "center", color: "var(--color-text-muted)", padding: "20px" }}>No attendance records yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {employee.attendance.sort((a, b) => new Date(b.date) - new Date(a.date)).map((record, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "12px", border: "1px solid var(--color-border)", borderRadius: "8px" }}>
                      <div>
                        <p style={{ fontWeight: 600 }}>{new Date(record.date).toLocaleDateString('en-GB')}</p>
                        <p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>{record.checkIn} - {record.checkOut}</p>
                      </div>
                      <span className={`status-pill ${record.status === "Present" ? "status-active" : record.status === "Absent" ? "status-inactive" : "status-low"}`}>
                        {record.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PERFORMANCE TAB */}
          {activeTab === "performance" && (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
              <Banknote size={48} style={{ opacity: 0.2, marginBottom: "16px" }} />
              <h3 style={{ fontWeight: 600, color: "var(--color-text)" }}>Performance Metrics</h3>
              <p>Performance data will be calculated once the POS is fully linked to employees.</p>
            </div>
          )}

          {/* PAYROLL TAB */}
          {activeTab === "payroll" && (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
              <Banknote size={48} style={{ opacity: 0.2, marginBottom: "16px" }} />
              <h3 style={{ fontWeight: 600, color: "var(--color-text)" }}>Payroll Management</h3>
              <p>Advance payments, deductions, and payslips will be built in the next phase.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
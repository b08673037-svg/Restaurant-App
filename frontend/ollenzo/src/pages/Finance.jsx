import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Finance/Finance.css";
import { Wallet, ArrowDownRight, ArrowUpRight, Plus, X } from "lucide-react";

export default function Finance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Ingredients");
  const [error, setError] = useState("");

  const fetchFinanceData = async () => {
    try {
      const res = await api.get("/finance/overview");
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, []);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/finance/expenses", {
        title,
        amount: Number(amount),
        category,
        date: new Date().toISOString(),
      });
      setIsModalOpen(false);
      setTitle("");
      setAmount("");
      fetchFinanceData(); // Refresh the table and KPIs
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add expense");
    }
  };

  if (loading) return <div className="finance-container"><div className="skeleton" style={{ height: "200px" }}></div></div>;

  return (
    <div className="finance-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">Financial Management</h1>
          <p className="welcome-desc">Monitor your restaurant's income, expenses, and profit.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Add Expense
        </button>
      </div>

      {/* KPIs */}
      <div className="finance-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Income</span>
            <Wallet size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">Rs. {data.kpis.totalIncome.toFixed(2)}</div>
          <div className="kpi-change">From confirmed sales</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Expenses</span>
            <ArrowDownRight size={20} color="var(--color-danger)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-danger)" }}>
            Rs. {data.kpis.totalExpenses.toFixed(2)}
          </div>
          <div className="kpi-change">Money spent</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Net Profit</span>
            <ArrowUpRight size={20} color="var(--color-success)" />
          </div>
          <div className="kpi-value" style={{ color: data.kpis.netProfit >= 0 ? "var(--color-success)" : "var(--color-danger)" }}>
            Rs. {data.kpis.netProfit.toFixed(2)}
          </div>
          <div className="kpi-change">Income minus expenses</div>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Recent Expenses</h2>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="expense-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Category</th>
                <th>Method</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.recentExpenses.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
                    No expenses recorded yet.
                  </td>
                </tr>
              ) : (
                data.recentExpenses.map((exp) => (
                  <tr key={exp._id}>
                    <td>{new Date(exp.date).toLocaleDateString('en-GB')}</td>
                    <td style={{ fontWeight: 500 }}>{exp.title}</td>
                    <td><span className="status-badge" style={{ background: "var(--color-bg-secondary)", color: "var(--color-text)" }}>{exp.category}</span></td>
                    <td>{exp.paymentMethod}</td>
                    <td style={{ fontWeight: 600 }}>Rs. {exp.amount.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Add New Expense</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleAddExpense} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="input-group">
                <label>Expense Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Chicken Supplies" />
              </div>
              
              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Amount (PKR)</label>
                  <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required min="1" placeholder="Rs. 5000" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: "100%", padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--color-border)" }}>
                    <option value="Ingredients">Ingredients</option>
                    <option value="Salaries">Salaries</option>
                    <option value="Rent">Rent</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: "16px", justifyContent: "center" }}>
                Save Expense
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
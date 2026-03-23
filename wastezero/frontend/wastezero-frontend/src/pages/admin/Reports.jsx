import Layout from "../../components/Layout";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";
import "../../styles/reports.css";

function Reports() {
  const [stats, setStats] = useState(null);
  const token = localStorage.getItem("token");

  const fetchStats = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5001/api/admin/stats",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setStats(res.data);
    } catch (error) {
      console.log("Reports Fetch Error:", error);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, [token]);

  if (!stats) {
    return (
      <Layout>
        <p>Loading analytics...</p>
      </Layout>
    );
  }

  /* ================= CALCULATIONS ================= */

  const totalUsers = stats.totalUsers + stats.totalNGOs;

  const suspensionRate = totalUsers
    ? ((stats.suspendedUsers / totalUsers) * 100).toFixed(1)
    : 0;

  const closureRate = stats.totalOpportunities
    ? (
        ((stats.totalOpportunities - stats.openOpportunities) /
          stats.totalOpportunities) *
        100
      ).toFixed(1)
    : 0;

  const healthScore = Math.max(
    0,
    100 - suspensionRate * 2 - (100 - closureRate)
  ).toFixed(0);

  const monthlyUserData =
    stats.monthlyUsers?.map((item) => ({
      month: item._id,
      users: item.count
    })) || [];

  const monthlyOpportunityData =
    stats.monthlyOpportunities?.map((item) => ({
      month: item._id,
      opportunities: item.count
    })) || [];

  const opportunityStatusData = [
    { name: "Open", value: stats.openOpportunities },
    {
      name: "Closed",
      value: stats.totalOpportunities - stats.openOpportunities
    }
  ];

  const COLORS = ["#2e7d32", "#d32f2f"];

  const latestMonth = monthlyUserData[monthlyUserData.length - 1];
  const previousMonth = monthlyUserData[monthlyUserData.length - 2];

  let growthRate = 0;
  if (latestMonth && previousMonth) {
    growthRate = (
      ((latestMonth.users - previousMonth.users) /
        previousMonth.users) *
      100
    ).toFixed(1);
  }

  return (
    <Layout>
      <div className="reports-page">

        <h2 className="analytics-heading">
          Advanced Platform Analytics
        </h2>

        {/* ROW 1 */}
        <div className="reports-grid">

          <div className="chart-card">
            <h3>Monthly User Growth</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthlyUserData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#1976d2"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Monthly Opportunity Creation</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthlyOpportunityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="opportunities"
                  stroke="#2e7d32"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

        </div>

        {/* ROW 2 */}
        <div className="reports-grid" style={{ marginTop: "30px" }}>

          <div className="chart-card">
            <h3>Opportunity Status Breakdown</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={opportunityStatusData} dataKey="value" outerRadius={100}>
                  {opportunityStatusData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="side-stack">

            <div className="insight-box">
              <h3>Performance Insights</h3>
              <ul>
                <li>User growth rate: {growthRate}%</li>
                <li>Opportunity closure rate: {closureRate}%</li>
                <li>Suspension rate: {suspensionRate}%</li>
                <li>Platform Health Score: {healthScore}/100</li>
              </ul>

              <div className="health-bar-container">
                <div
                  className={`health-bar-fill ${
                    healthScore > 75
                      ? "health-good"
                      : healthScore > 50
                      ? "health-medium"
                      : "health-bad"
                  }`}
                  style={{ width: `${healthScore}%` }}
                />
              </div>
            </div>

            <div className="insight-box">
              <h3>Risk Monitor</h3>

              {suspensionRate > 15 && (
                <p className="risk-high">
                  High suspension activity detected.
                </p>
              )}

              {growthRate < 0 && (
                <p className="risk-warning">
                  Negative user growth detected.
                </p>
              )}

              {healthScore > 75 && (
                <p className="risk-safe">
                  Platform health is strong.
                </p>
              )}
            </div>

          </div>

        </div>

      </div>
    </Layout>
  );
}

export default Reports;
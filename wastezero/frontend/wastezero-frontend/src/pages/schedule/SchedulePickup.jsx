import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";
import axios from "axios";
import { Bell } from "lucide-react";
import "../../styles/SchedulePickup.css";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5001";

const TIME_SLOTS = [
  "08:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
];

const WASTE_TYPES = [
  "Paper",
  "Plastic",
  "Glass",
  "Metal",
  "Electronic Waste",
  "Organic Waste",
];

function SchedulePickup() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  const [tab, setTab] = useState("schedule"); // "new" | "schedule"
  const [step, setStep] = useState(0); 
  const [acceptedApps, setAcceptedApps] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const [form, setForm] = useState({
    opportunity: "",
    address: "",
    city: "",
    pickupDate: "",
    timeSlot: "",
    wasteType: "",
    additionalNotes: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchHistory();
    fetchAcceptedApps();
  }, [token]);

  const fetchAcceptedApps = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API}/api/applications/volunteer`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const accepted = res.data.filter(a => a.status === "accepted");
      setAcceptedApps(accepted);
    } catch (err) {
      console.error("Failed to fetch accepted apps");
    }
  };

  const fetchHistory = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API}/api/pickups/volunteer`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to fetch pickup history");
    } finally {
      setLoadingHistory(false);
    }
  };

  const canGoToStep2 = () => {
    return (
      form.address.trim() &&
      form.city.trim() &&
      form.pickupDate &&
      form.timeSlot
    );
  };

  const goNext = () => {
    setError("");
    if (step === 0 && !form.opportunity) {
      setError("Please select an opportunity for this pickup.");
      return;
    }
    if (step === 1 && !canGoToStep2()) {
      setError("Please fill Address, City, Pickup Date, and Preferred Time Slot.");
      return;
    }
    setStep(prev => prev + 1);
  };

  const goPrevious = () => setStep(prev => prev - 1);

  const resetForNew = () => {
    setForm({
      opportunity: "",
      address: "",
      city: "",
      pickupDate: "",
      timeSlot: "",
      wasteType: "",
      additionalNotes: "",
    });
    setStep(0);
  };

  const schedulePickup = async () => {
    setError("");
    if (!form.wasteType) {
      setError("Please select a waste type.");
      return;
    }
    if (!form.additionalNotes.trim()) {
      form.additionalNotes = "No special instructions";
    }

    setSubmitting(true);
    try {
      if (token) {
        await axios.post(
          `${API}/api/pickups`,
          {
            opportunity: form.opportunity,
            address: form.address,
            city: form.city,
            pickupDate: form.pickupDate,
            timeSlot: form.timeSlot,
            wasteType: form.wasteType,
            additionalNotes: form.additionalNotes,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        fetchHistory();
      }
      setTab("schedule");
      resetForNew();
    } catch (e) {
      setError(e?.message || "Failed to schedule pickup");
    } finally {
      setSubmitting(false);
    }
  };

  const HistoryEmpty = () => (
    <div className="sp-history-empty">
      <p className="sp-history-empty-text">You haven't scheduled any pickups yet.</p>
      <button
        className="sp-history-empty-btn"
        onClick={() => { setTab("new"); setStep(0); }}
      >
        Schedule your first pickup
      </button>
    </div>
  );

  return (
    <Layout>
      <div className="vol-container sp-page">
        <div className="vol-header">
          <div>
            <h2 className="dashboard-title">Schedule Pickup</h2>
            <p className="dashboard-welcome">Request waste collection and manage your pickups</p>
          </div>
        </div>

        <div className="sp-tabs">
          <button
            className={tab === "schedule" ? "sp-tab active" : "sp-tab"}
            onClick={() => { setTab("schedule"); setError(""); }}
          >
            My Schedule
          </button>
          <button
            className={tab === "new" ? "sp-tab active" : "sp-tab"}
            onClick={() => { setTab("new"); setStep(0); setError(""); }}
          >
            Schedule New
          </button>
        </div>

        {tab === "schedule" ? (
          <div className="sp-schedule-container">
            <div className="sp-calendar-section">
              <div className="sp-card">
                <div className="sp-calendar-header">
                  <h3>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                  <div className="sp-calendar-nav">
                    <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}>←</button>
                    <button onClick={() => setCurrentDate(new Date())}>Today</button>
                    <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}>→</button>
                  </div>
                </div>
                
                <div className="sp-calendar-grid">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                    <div key={d} className="sp-day-label">{d}</div>
                  ))}
                  {Array.from({ length: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay() }).map((_, i) => (
                    <div key={`empty-${i}`} className="sp-day empty"></div>
                  ))}
                  {Array.from({ length: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate() }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const dayPickups = history.filter(h => h.pickupDate === dateStr);
                    
                    return (
                      <div key={day} className={`sp-day ${dayPickups.length > 0 ? "has-pickup" : ""}`}>
                        <span className="day-number">{day}</span>
                        <div className="day-events">
                          {dayPickups.map(p => (
                            <div key={p._id} className={`pickup-marker ${p.status}`}></div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="sp-reminders-section">
              <div className="sp-card">
                <div className="sp-card-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Bell size={16} color="#11635c" /> Reminders & Upcoming
                </div>
                <div className="sp-reminder-list">
                  {history
                    .filter(h => new Date(h.pickupDate) >= new Date().setHours(0,0,0,0))
                    .sort((a, b) => new Date(a.pickupDate) - new Date(b.pickupDate))
                    .slice(0, 5)
                    .map(h => (
                      <div key={h._id} className="sp-reminder-item">
                        <div className={`status-indicator ${h.status}`}></div>
                        <div className="reminder-content">
                          <strong>{h.wasteType} Collection</strong>
                          <p>{h.pickupDate} at {h.timeSlot}</p>
                          <small>{h.address}</small>
                        </div>
                      </div>
                    ))}
                  {history.filter(h => new Date(h.pickupDate) >= new Date().setHours(0,0,0,0)).length === 0 && (
                    <p className="sp-empty" style={{ textAlign: "center", padding: "20px" }}>No upcoming pickups scheduled.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="sp-columns">
            {tab === "new" && (
              <div className="sp-col sp-col-form">
                <div className="sp-card">
                  <div className="sp-card-title">
                    {step === 0 ? "Select Opportunity" : 
                     step === 1 ? "Details & Location" : "Review Pickup"}
                  </div>
                  {step === 0 ? (
                    <p className="sp-card-sub">Choose an accepted placement</p>
                  ) : step === 1 ? (
                    <p className="sp-card-sub">Where and when?</p>
                  ) : (
                    <p className="sp-card-sub">Final review</p>
                  )}

                  <div className="sp-form-body">
                    {step === 0 && (
                      <div className="sp-field">
                        <label>Your Placements</label>
                        {acceptedApps.length === 0 ? (
                          <div className="sp-error" style={{ background: "#fffbeb", color: "#92400e", borderColor: "#fde68a" }}>
                            No accepted applications yet.
                          </div>
                        ) : (
                          <div className="sp-radio-grid scrollable" style={{ maxHeight: "300px", overflowY: "auto" }}>
                            {acceptedApps.map(app => (
                              <label key={app._id} className="sp-radio">
                                <input
                                  type="radio"
                                  name="opportunity"
                                  value={app.opportunity?._id}
                                  checked={form.opportunity === app.opportunity?._id}
                                  onChange={() => setForm(prev => ({ ...prev, opportunity: app.opportunity?._id }))}
                                />
                                <div>
                                  <span>{app.opportunity?.title}</span>
                                  <small style={{ display: "block", fontSize: "11px", color: "#6b7280" }}>{app.opportunity?.ngo?.name}</small>
                                </div>
                              </label>
                            ))}
                          </div>
                        )}
                        {error && <div className="sp-error">{error}</div>}
                        <div className="sp-actions-right">
                          <button className="sp-primary-btn" onClick={goNext} disabled={acceptedApps.length === 0}>
                            Continue
                          </button>
                        </div>
                      </div>
                    )}

                    {step === 1 && (
                      <>
                        <div className="sp-field">
                          <label>Address</label>
                          <input
                            value={form.address}
                            onChange={e => setForm(prev => ({ ...prev, address: e.target.value }))}
                            placeholder="Street address"
                            type="text"
                          />
                        </div>
                        <div className="sp-field">
                          <label>City</label>
                          <input
                            value={form.city}
                            onChange={e => setForm(prev => ({ ...prev, city: e.target.value }))}
                            placeholder="City"
                            type="text"
                          />
                        </div>
                        <div className="sp-row-2">
                          <div className="sp-field">
                            <label>Date</label>
                            <input
                              value={form.pickupDate}
                              onChange={e => setForm(prev => ({ ...prev, pickupDate: e.target.value }))}
                              type="date"
                            />
                          </div>
                          <div className="sp-field">
                            <label>Time Slot</label>
                            <select
                              value={form.timeSlot}
                              onChange={e => setForm(prev => ({ ...prev, timeSlot: e.target.value }))}
                            >
                              <option value="">Select slot</option>
                              {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                        </div>
                        {error && <div className="sp-error">{error}</div>}
                        <div className="sp-actions-right">
                          <button className="sp-primary-btn" onClick={goNext}>Next Step</button>
                        </div>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <div className="sp-field">
                          <label>Waste Type</label>
                          <div className="sp-radio-grid">
                            {WASTE_TYPES.map(w => (
                              <label key={w} className="sp-radio">
                                <input
                                  type="radio"
                                  name="wasteType"
                                  value={w}
                                  checked={form.wasteType === w}
                                  onChange={() => setForm(prev => ({ ...prev, wasteType: w }))}
                                />
                                <span>{w}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                        <div className="sp-field">
                          <label>Notes</label>
                          <textarea
                            value={form.additionalNotes}
                            onChange={e => setForm(prev => ({ ...prev, additionalNotes: e.target.value }))}
                            placeholder="Instructions..."
                          />
                        </div>
                        {error && <div className="sp-error">{error}</div>}
                        <div className="sp-actions-between">
                          <button className="sp-secondary-btn" onClick={goPrevious}>Previous</button>
                          <button className="sp-primary-btn" onClick={schedulePickup} disabled={submitting}>
                            {submitting ? "Scheduling..." : "Schedule Pickup"}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default SchedulePickup;

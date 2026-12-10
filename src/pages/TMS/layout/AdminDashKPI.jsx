// src/pages/TMS/layout/AdminDashKPI.jsx
import React, { useMemo } from "react";
import {
  FaLayerGroup,
  FaSyncAlt,
  FaClock,
  FaCheckCircle,
  FaUsers,
  FaUserGraduate,
  FaArrowUp,
  FaStopCircle,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function AdminDashKPI({ data }) {
  const navigate = useNavigate();
  if (!data) return null;
  // Extract relevant sections from the full dashboard API response
  const kpi = data.kpi_cards || {};
  const themes = data.theme_wise_performance || [];

  // 1. Calculate Overall Target & Onboarded Aggregations
  const { totalTarget, totalOnboarded, achievementPercentage } = useMemo(() => {
    let targetSum = 0;
    let onboardedSum = 0;

    themes.forEach((t) => {
      targetSum += t.target || 0;
      onboardedSum += t.onboarded || 0;
    });

    const percentage =
      targetSum > 0 ? ((onboardedSum / targetSum) * 100).toFixed(1) : 0.0;

    return {
      totalTarget: targetSum,
      totalOnboarded: onboardedSum,
      achievementPercentage: percentage,
    };
  }, [themes]);

  // 2. Extract Batch/Participant KPI Metrics
  const {
    total_batches_created = 0,
    total_pax_count = 0,
    pending_batches = 0,
    pending_pax_count = 0,
    scheduled_batches = 0,
    scheduled_pax_count = 0,
    ongoing_batches = 0,
    ongoing_pax_count = 0,
    completed_batches = 0,
    completed_pax_count = 0,
    review_batches = 0,
    review_pax_count = 0,
    closed_batches = 0,
    closed_pax_count = 0,
    rejected_batches = 0,
    rejected_pax_count = 0,
    total_participants_allotted = 0,
    total_participants_trained = 0,
  } = kpi;

  const handleCardClick = (status) => {
    if (!status) return;

    if (status === "ALL") {
      navigate("/tms/batches-list/");
      return;
    }

    navigate(`/tms/batches-list/?status=${encodeURIComponent(status)}`);
  };

  // 3. Define KPI Cards
  const cards = [
    {
      title: "Total Batches Created",
      value: total_batches_created,
      icon: <FaLayerGroup />,
      iconBg: "#e0e7ff",
      color: "#3b82f6",
      trendText: total_pax_count,
      trendSuffix: "Participants",
      status: "ALL",
    },
    {
      title: "Pending Approval",
      value: pending_batches,
      icon: <FaClock />,
      iconBg: "#fef08a",
      color: "#ca8a04",
      trendText: pending_pax_count,
      trendSuffix: "Participants",
      status: "PENDING",
    },
    {
      title: "Scheduled Batches",
      value: scheduled_batches,
      icon: <FaClock />,
      iconBg: "#fef08a",
      color: "#ca8a04",
      trendText: scheduled_pax_count,
      trendSuffix: "Participants",
      status: "SCHEDULED",
    },
    {
      title: "Ongoing Batches",
      value: ongoing_batches,
      icon: <FaSyncAlt />,
      iconBg: "#ffedd5",
      color: "#f97316",
      trendText: ongoing_pax_count,
      trendSuffix: "Participants",
      status: "ONGOING",
    },
    {
      title: "Completed Batches",
      value: completed_batches,
      icon: <FaCheckCircle />,
      iconBg: "#dcfce7",
      color: "#22c55e",
      trendText: completed_pax_count,
      trendSuffix: "Participants",
      status: "COMPLETED",
    },
    {
      title: "Under Review",
      value: review_batches,
      icon: <FaClock />,
      iconBg: "#fef08a",
      color: "#ca8a04",
      trendText: review_pax_count,
      trendSuffix: "Participants",
      status: "REVIEW",
    },
    {
      title: "Closed Batches",
      value: closed_batches,
      icon: <FaCheckCircle />,
      iconBg: "#dcfce7",
      color: "#22c55e",
      trendText: closed_pax_count,
      trendSuffix: "Participants",
      status: "CLOSED",
    },
    {
      title: "Rejected Batches",
      value: rejected_batches,
      icon: <FaStopCircle />,
      iconBg: "#fce8e8",
      color: "#ef4444",
      trendText: rejected_pax_count,
      trendSuffix: "Participants",
      status: "REJECTED",
    },
    {
      title: "Participants Onboarded",
      value: total_participants_allotted.toLocaleString(),
      icon: <FaUsers />,
      iconBg: "#f3e8ff",
      color: "#a855f7",
      trendText: "Onboarded",
      trendSuffix: "across Training Requests",
    },
    {
      title: "Participants Trained",
      value: total_participants_trained.toLocaleString(),
      icon: <FaUserGraduate />,
      iconBg: "#ccfbf1",
      color: "#14b8a6",
      trendText: "Certified",
      trendSuffix: "graduates",
    },
  ];

  return (
    <div className="admin-kpi-wrapper">
      {/* HIGHLIGHTED: OVERALL TARGETS VS ONBOARDED */}
      <div className="target-highlight-banner">
        <div className="tb-left">
          <h3 className="tb-title">
            Total Participants Onboarded vs Overall Target
          </h3>
          <div className="tb-numbers">
            <span className="tb-onboarded">
              {totalOnboarded.toLocaleString()}
            </span>
            <span className="tb-divider">/</span>
            <span className="tb-target">{totalTarget.toLocaleString()}</span>
          </div>
        </div>
        <div className="tb-right">
          <div className="tb-progress-text">
            {achievementPercentage}% Achieved
          </div>
          <div className="tb-progress-bar-bg">
            <div
              className="tb-progress-bar-fill"
              style={{ width: `${Math.min(achievementPercentage, 100)}%` }}
            ></div>
          </div>
          <div className="tb-subtitle">
            Remaining:{" "}
            {Math.max(0, totalTarget - totalOnboarded).toLocaleString()} to
            onboard
          </div>
        </div>
      </div>

      {/* BATCH WISE STATS HEADER */}
      <h3 className="kpi-section-title">Batch & Training Metrics Overview</h3>

      {/* EXISTING KPI GRID */}
      <div className="admin-kpi-grid">
        {" "}
        {cards.map((card, idx) => {
          const isClickable = Object.prototype.hasOwnProperty.call(
            card,
            "status",
          );
          return (
            <div
              className={`admin-kpi-card ${isClickable ? "admin-kpi-card-clickable" : ""}`}
              key={idx}
              onClick={() => isClickable && handleCardClick(card.status)}
              onKeyDown={(e) => {
                if (isClickable && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  handleCardClick(card.status);
                }
              }}
              role={isClickable ? "button" : undefined}
              tabIndex={isClickable ? 0 : undefined}
              title={
                isClickable
                  ? card.status
                    ? `View ${card.status.toLowerCase()} batches`
                    : "View all batches"
                  : undefined
              }
            >
              {" "}
              <div className="kpi-header">
                {" "}
                <div
                  className="kpi-icon"
                  style={{ background: card.iconBg, color: card.color }}
                >
                  {" "}
                  {card.icon}{" "}
                </div>{" "}
                <div className="kpi-title">{card.title}</div>{" "}
              </div>{" "}
              <div className="kpi-value">{card.value}</div>{" "}
              <div className="kpi-trend">
                {" "}
                <FaArrowUp
                  style={{ color: "#22c55e", fontSize: 15, marginTop: 2 }}
                />{" "}
                <div>
                  {" "}
                  <span style={{ color: "#22c55e", fontWeight: 600 }}>
                    {" "}
                    {card.trendText}{" "}
                  </span>{" "}
                  <span style={{ color: "#94a3b8" }}>
                    {" "}
                    {card.trendSuffix}{" "}
                  </span>{" "}
                </div>{" "}
              </div>
            </div>
          );
        })}{" "}
      </div>

      {/* STYLES */}
      <style>{`
       
/* ================= MAIN WRAPPER ================= */

.admin-kpi-wrapper {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  margin-bottom: 24px;
  box-sizing: border-box;
}

/* ================= TARGET HIGHLIGHT BANNER ================= */

.target-highlight-banner {
  background: linear-gradient(135deg, #1e3a8a, #3b82f6);
  color: white;
  border-radius: 16px;
  padding: 24px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 50px;
  box-shadow: 0 10px 25px -5px rgba(37, 99, 235, 0.3);
  flex-wrap: wrap;
  gap: 24px;
  width: 100%;
  box-sizing: border-box;
}

.tb-left {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  flex: 1 1 300px;
}

.tb-title {
  margin: 0;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 700;
  color: #bfdbfe;
  line-height: 1.5;
}

.tb-numbers {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-family: 'Inter', sans-serif;
  flex-wrap: wrap;
}

.tb-onboarded {
  font-size: 40px;
  font-weight: 800;
  line-height: 1;
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
}

.tb-divider {
  font-size: 28px;
  font-weight: 300;
  opacity: 0.5;
}

.tb-target {
  font-size: 24px;
  font-weight: 600;
  opacity: 0.9;
}

.tb-right {
  flex: 1 1 250px;
  min-width: 0;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.tb-progress-text {
  font-size: 20px;
  font-weight: 800;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
}

.tb-progress-bar-bg {
  width: 100%;
  height: 8px;
  background: rgba(255,255,255,0.2);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 8px;
}

.tb-progress-bar-fill {
  height: 100%;
  background: #4ade80;
  border-radius: 999px;
  transition: width 1s ease-out;
  box-shadow: 0 0 10px rgba(74,222,128,0.5);
}

.tb-subtitle {
  font-size: 13px;
  font-weight: 500;
  color: #bfdbfe;
  text-align: right;
}

/* ================= SECTION HEADING ================= */

.kpi-section-title {
  position: relative;
  font-size: 23px;
  font-weight: 800;
  color: #163A63;
  margin: 32px 0 24px;
  padding-bottom: 13px;
  text-align: center;
  letter-spacing: 0.4px;
  line-height: 1.3;
  border-bottom: 2px solid #dbe5f0;
  text-shadow:
    0 1px 2px rgba(255,255,255,0.95),
    0 2px 5px rgba(30,58,138,0.12);
}

/* ================= KPI GRID ================= */

.admin-kpi-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  width: 100%;
  min-width: 0;
}

.admin-kpi-card {
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  min-width: 0;
  box-sizing: border-box;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
  transition: all 0.2s ease;
}

.admin-kpi-card-clickable {
  cursor: pointer;
}

.admin-kpi-card:hover {
  transform: translateY(-3px);
  border-color: #cbd5e1;
  box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);
}

.admin-kpi-card-clickable:hover {
  border-color: #3b82f6;
  box-shadow: 0 12px 20px -5px rgba(59,130,246,0.18);
}

.admin-kpi-card-clickable:active {
  transform: translateY(-1px);
}

.admin-kpi-card-clickable:focus-visible {
  outline: 3px solid rgba(59,130,246,0.35);
  outline-offset: 2px;
}

/* ================= CARD HEADER ================= */

.kpi-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
  min-height: 40px;
  min-width: 0;
}

.kpi-icon {
  width: 36px;
  height: 36px;
  min-width: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.kpi-title {
  font-size: 13px;
  font-weight: 700;
  color: #475569;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.kpi-value {
  font-size: 26px;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 8px;
  font-family: 'Inter', sans-serif;
  letter-spacing: -0.5px;
  overflow-wrap: anywhere;
}

.kpi-trend {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 15px;
  line-height: 1.4;
  min-width: 0;
  overflow-wrap: anywhere;
}

.kpi-trend > div {
  min-width: 0;
  overflow-wrap: anywhere;
}

/* ================= 1400px AND ABOVE ================= */

@media (min-width: 1400px) {

  .admin-kpi-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 20px;
  }

  .admin-kpi-card {
    padding: 20px;
  }

  .kpi-title {
    font-size: 14px;
  }

  .kpi-value {
    font-size: 29px;
  }

  .target-highlight-banner {
    padding: 28px 36px;
  }

  .tb-onboarded {
    font-size: 44px;
  }
}

/* ================= MAX 1200px ================= */

@media (max-width: 1200px) {

  .admin-kpi-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
  }

  .admin-kpi-card {
    padding: 14px;
  }

  .kpi-value {
    font-size: 24px;
  }

  .target-highlight-banner {
    padding: 22px 24px;
  }

  .tb-onboarded {
    font-size: 36px;
  }

  .kpi-section-title {
    font-size: 21px;
  }
}

/* ================= MAX 1024px ================= */

@media (max-width: 1024px) {

  .admin-kpi-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .admin-kpi-card {
    padding: 13px;
  }

  .kpi-header {
    gap: 9px;
  }

  .kpi-title {
    font-size: 12px;
  }

  .kpi-value {
    font-size: 23px;
  }

  .kpi-trend {
    font-size: 13px;
  }

  .target-highlight-banner {
    padding: 20px;
    gap: 18px;
  }

  .tb-onboarded {
    font-size: 34px;
  }

  .tb-target {
    font-size: 21px;
  }

  .tb-right {
    max-width: 340px;
  }
}

/* ================= MAX 900px ================= */

@media (max-width: 900px) {

  .admin-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .admin-kpi-card {
    padding: 15px;
  }

  .kpi-title {
    font-size: 13px;
  }

  .kpi-value {
    font-size: 25px;
  }

  .target-highlight-banner {
    flex-direction: column;
    align-items: stretch;
    padding: 22px;
    margin-bottom: 35px;
  }

  .tb-left {
    flex: 1 1 auto;
  }

  .tb-right {
    width: 100%;
    max-width: 100%;
    align-items: flex-start;
  }

  .tb-subtitle {
    text-align: left;
  }

  .kpi-section-title {
    font-size: 20px;
    margin: 26px 0 20px;
  }
}

/* ================= MAX 600px ================= */

@media (max-width: 600px) {

  .admin-kpi-wrapper {
    margin-bottom: 18px;
  }

  .admin-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .admin-kpi-card {
    padding: 12px;
    border-radius: 10px;
  }

  .kpi-header {
    gap: 8px;
    margin-bottom: 10px;
    min-height: 36px;
  }

  .kpi-icon {
    width: 32px;
    height: 32px;
    min-width: 32px;
    font-size: 14px;
  }

  .kpi-title {
    font-size: 12px;
  }

  .kpi-value {
    font-size: 22px;
  }

  .kpi-trend {
    font-size: 12px;
    gap: 4px;
  }

  .kpi-trend svg {
    font-size: 12px !important;
    flex-shrink: 0;
  }

  .target-highlight-banner {
    padding: 18px;
    border-radius: 12px;
    gap: 16px;
    margin-bottom: 28px;
  }

  .tb-title {
    font-size: 12px;
    letter-spacing: 0.6px;
  }

  .tb-onboarded {
    font-size: 30px;
  }

  .tb-divider {
    font-size: 23px;
  }

  .tb-target {
    font-size: 20px;
  }

  .tb-progress-text {
    font-size: 17px;
  }

  .tb-subtitle {
    font-size: 12px;
  }

  .kpi-section-title {
    font-size: 18px;
    margin: 22px 0 16px;
    padding-bottom: 10px;
  }
}

/* ================= MAX 400px ================= */

@media (max-width: 400px) {

  .admin-kpi-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }

  .admin-kpi-card {
    padding: 14px;
  }

  .kpi-header {
    align-items: center;
    min-height: auto;
  }

  .kpi-title {
    font-size: 13px;
  }

  .kpi-value {
    font-size: 24px;
  }

  .kpi-trend {
    font-size: 13px;
  }

  .target-highlight-banner {
    padding: 15px;
    margin-bottom: 24px;
  }

  .tb-onboarded {
    font-size: 27px;
  }

  .tb-divider {
    font-size: 20px;
  }

  .tb-target {
    font-size: 18px;
  }

  .tb-title {
    font-size: 11px;
  }

  .tb-progress-text {
    font-size: 16px;
  }

  .tb-subtitle {
    font-size: 11px;
  }

  .kpi-section-title {
    font-size: 16px;
    margin: 20px 0 14px;
  }
}

      `}</style>
    </div>
  );
}

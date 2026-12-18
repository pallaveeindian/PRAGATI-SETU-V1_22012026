// src/pages/TMS/BMMU/bmmu_tms_dashboard.jsx
import React, { useContext, useEffect, useState } from "react";
import Header from "../layout/header";
import Footer from "../layout/footer";
import LeftNav from "../layout/tms_LeftNav";
import TMSDashHeader from "../layout/TMSDashHeader";
import AdminDashKPI from "../layout/AdminDashKPI";
import AdminThemeChart from "../layout/AdminThemeChart";
import AdminParticipantDemographics from "../layout/AdminParticipantDemographics";

import { AuthContext } from "../../../contexts/AuthContext";
import api from "../../../api/axios";
import { getCanonicalRole } from "../../../utils/roleUtils";

export default function BmmuTmsDashboard() {
  const { user } = useContext(AuthContext) || {};
  const role = getCanonicalRole(user || {});

  const [navCollapsed, setNavCollapsed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filters
  const [financialYear, setFinancialYear] = useState("2026-27");
  const [dashboardData, setDashboardData] = useState(null);

  /* ---------------- Fetch Unified Admin Metrics ---------------- */
  useEffect(() => {
    // Only proceed if user is BMMU
    if (role !== "bmmu" || !user?.id) return;

    const fetchDashboardMetrics = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.get("/tms/admin/dashboard-metrics/", {
          params: { financial_year: financialYear },
        });
        setDashboardData(response.data);
      } catch (err) {
        console.error("Failed to load BMMU dashboard metrics:", err);
        setError(
          "Failed to load dashboard metrics. Please try again or verify your geoscope mappings.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardMetrics();
  }, [role, user?.id, financialYear]);

  return (
    <div className="app-shell">
      <Header />
      <div className="content-area">
        <LeftNav
          collapsed={navCollapsed}
          onToggle={() => setNavCollapsed((v) => !v)}
        />
        <div className="main-area">
          <main className="admin-dashboard-main">
            {/* Unified Parallax Header */}
            <TMSDashHeader
              partnerName="BMMU Performance Dashboard"
              username={user?.first_name || user?.username || "BMMU Officer"}
              financialYear={financialYear}
              setFinancialYear={setFinancialYear}
              loading={loading}
              theme="tms"
            />

            <div className="dashboard-content-pad">
              {error ? (
                <div className="alert-danger">
                  <span style={{ fontSize: 20, marginRight: 8 }}>⚠</span>
                  {error}
                </div>
              ) : loading ? (
                <div className="loading-state">
                  <div className="spinner"></div>
                  <p>Compiling block-level analytics for {financialYear}...</p>
                </div>
              ) : dashboardData ? (
                <div className="admin-grid-layout">
                  {/* 1. KPI Cards */}
                  <AdminDashKPI data={dashboardData} />

                  {/* 2. Theme Wise Performance Chart */}
                  <AdminThemeChart
                    data={dashboardData.theme_wise_performance}
                  />

                  {/* 3. Demographics Bifurcation */}
                  <AdminParticipantDemographics
                    data={dashboardData.participant_bifurcation}
                  />
                </div>
              ) : null}
            </div>
          </main>
          <Footer />
        </div>
      </div>

      <style>{`
        .content-area { display: flex; flex: 1; min-height: 0; background: linear-gradient(to bottom, #fff 0%, #fff 35%, #496D9C 90%, #496D9C 100%);}
        .main-area { display: flex; flex-direction: column; flex: 1; min-width: 0; }
        .admin-dashboard-main { flex: 1; overflow-y: auto; }
        footer { flex-shrink: 0; margin-top: auto; }

        .dashboard-content-pad {
  padding: 30px 60px;
  max-width: 100%;
  width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
  min-width: 0;
}
        
  

  /* =====================================================
     BASE LAYOUT
  ===================================================== */

  .content-area {
    display: flex;
    flex: 1;
    min-height: 0;
    min-width: 0;
    background: linear-gradient(
      to bottom,
      #fff 0%,
      #fff 35%,
      #496D9C 90%,
      #496D9C 100%
    );
  }

  .main-area {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    width: 0;
  }

  .admin-dashboard-main {
    flex: 1;
    min-width: 0;
    width: 100%;
    overflow-x: hidden;
    overflow-y: auto;
    box-sizing: border-box;
  }

  footer {
    flex-shrink: 0;
    margin-top: auto;
  }

  .dashboard-content-pad {
    padding: 30px 60px;
    max-width: 100%;
    width: 100%;
    box-sizing: border-box;
    margin: 0 auto;
    min-width: 0;
  }

  .admin-grid-layout {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
    min-width: 0;
  }

  .admin-grid-layout > * {
    min-width: 0;
    max-width: 100%;
  }

  .alert-danger {
    background: #fef2f2;
    border: 1px solid #f87171;
    color: #b91c1c;
    padding: 16px;
    border-radius: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    width: 100%;
  }

  .loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 80px 20px;
    color: #64748b;
    font-weight: 500;
    text-align: center;
    box-sizing: border-box;
  }

  .spinner {
    width: 36px;
    height: 36px;
    border: 3px solid #e2e8f0;
    border-top-color: #2563eb;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }


  /* =====================================================
     LARGE DESKTOP - 1400px AND ABOVE
  ===================================================== */

  @media (min-width: 1400px) {
    .dashboard-content-pad {
      padding: 35px 65px;
      max-width: 1800px;
    }

    .admin-grid-layout {
      gap: 24px;
    }

    .loading-state {
      padding: 100px 30px;
    }
  }


  /* =====================================================
     LAPTOP - 1200px AND BELOW
  ===================================================== */

  @media (max-width: 1200px) {
    .dashboard-content-pad {
      padding: 25px 35px;
    }

    .admin-grid-layout {
      gap: 18px;
    }

    .loading-state {
      padding: 65px 20px;
    }
  }


  /* =====================================================
     TABLET / SMALL LAPTOP - 1024px AND BELOW
  ===================================================== */

  @media (max-width: 1024px) {
    .dashboard-content-pad {
      padding: 22px 24px;
    }

    .admin-grid-layout {
      gap: 16px;
    }

    .alert-danger {
      padding: 14px;
      font-size: 14px;
    }

    .loading-state {
      padding: 55px 15px;
    }
  }


  /* =====================================================
     TABLET - 900px AND BELOW
  ===================================================== */

  @media (max-width: 900px) {
    .dashboard-content-pad {
      padding: 20px 18px;
    }

    .admin-grid-layout {
      gap: 15px;
    }

    .admin-grid-layout > * {
      width: 100%;
    }

    .loading-state {
      padding: 45px 15px;
      font-size: 14px;
    }

    .alert-danger {
      align-items: flex-start;
      line-height: 1.5;
    }
  }


  /* =====================================================
     MOBILE - 600px AND BELOW
  ===================================================== */

  @media (max-width: 600px) {
    .dashboard-content-pad {
      padding: 15px 12px;
    }

    .admin-grid-layout {
      gap: 13px;
    }

    .alert-danger {
      padding: 12px;
      border-radius: 9px;
      font-size: 13px;
    }

    .loading-state {
      padding: 40px 12px;
      font-size: 13px;
    }

    .spinner {
      width: 30px;
      height: 30px;
      margin-bottom: 12px;
    }
  }


  /* =====================================================
     SMALL MOBILE - 400px AND BELOW
  ===================================================== */

  @media (max-width: 400px) {
    .dashboard-content-pad {
      padding: 12px 9px;
    }

    .admin-grid-layout {
      gap: 11px;
    }

    .alert-danger {
      padding: 10px;
      font-size: 12px;
      border-radius: 8px;
    }

    .loading-state {
      padding: 32px 8px;
      font-size: 12px;
    }

    .spinner {
      width: 27px;
      height: 27px;
      border-width: 3px;
    }
  }


      `}</style>
    </div>
  );
}

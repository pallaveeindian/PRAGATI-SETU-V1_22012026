// src/pages/TMS/SMMU/smmu_tp_tva.jsx
import React, { useContext, useEffect, useMemo, useState } from "react";
import LeftNav from "../layout/tms_LeftNav";
import Header from "../layout/header";
import Footer from "../layout/footer";
import { AuthContext } from "../../../contexts/AuthContext";
import api, { TMS_API, LOOKUP_API } from "../../../api/axios";
import {
  getCanonicalRole,
  ROLE_WELCOME_MESSAGES,
} from "../../../utils/roleUtils";

export default function SmmuTargetAchievement() {
  const { user } = useContext(AuthContext) || {};
  const roleKey = getCanonicalRole(user);
  const roleMessage = ROLE_WELCOME_MESSAGES[roleKey] || "SMMU Dashboard";

  const [navCollapsed, setNavCollapsed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [targetsData, setTargetsData] = useState([]);

  // Filter States
  const [financialYear, setFinancialYear] = useState("2026-27");
  const [searchPartner, setSearchPartner] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("");
  const [selectedTrainingType, setSelectedTrainingType] = useState("");

  // Dropdown Options State
  const [districts, setDistricts] = useState([]);
  const [plans, setPlans] = useState([]);
  const [userThemes, setUserThemes] = useState(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const rowsPerPage = 25;

  /* ---------------- API Fetch ---------------- */
  async function fetchTargetsWithAchievements(page = 1) {
    // SURGICAL FIX: Prevent fetch race-condition. Wait for SMMU themes to load.
    if (roleKey === "smmu" && userThemes === null) return;

    setLoading(true);
    try {
      // Format themes array into comma-separated string for backend
      const themeString =
        roleKey === "smmu" && userThemes?.length > 0
          ? userThemes.join(",")
          : undefined;

      const resp = await TMS_API.trainingPartnerTargets.list({
        ach: 1,
        year: financialYear,
        district: selectedDistrict || undefined,
        training_plan: selectedPlan || undefined,
        training_plan__type_of_training: selectedTrainingType || undefined,
        page: page,
        themes: themeString, // SURGICAL FIX: Send to backend
        partner_name: searchPartner || undefined, // SURGICAL FIX: Send to backend
      });

      const items = resp?.data?.results || resp?.data || [];
      const count = resp?.data?.count || items.length;

      setTargetsData(items);
      setTotalItems(count);
    } catch (error) {
      console.error("Failed to fetch targets vs achievements:", error);
      setTargetsData([]);
    } finally {
      setLoading(false);
    }
  }

  // SURGICAL FIX: Triggers fetch on page change OR when userThemes finish loading
  useEffect(() => {
    if (roleKey === "smmu" && userThemes === null) return;
    fetchTargetsWithAchievements(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, userThemes]);

  // Initial load
  useEffect(() => {
    // Note: We removed the loose fetch() here because the dependency array above handles it safely now.

    // Fetch Districts
    LOOKUP_API.districts
      .list({ page_size: 500 })
      .then((res) => {
        setDistricts(res?.data?.results || []);
      })
      .catch(() => setDistricts([]));

    // Fetch Plans for this SMMU user
    const expert = user?.id || user?.user_id || null;
    if (expert) {
      TMS_API.trainingThemes
        .list({ expert, limit: 200 })
        .then(async (themesResp) => {
          const themeResults = themesResp?.data?.results || [];
          setUserThemes(themeResults.map((th) => th.theme_name));
          const collected = [];
          for (const th of themeResults) {
            try {
              const pResp = await TMS_API.trainingPlans.list({
                theme: th.id,
                limit: 500,
              });
              const pResults = pResp?.data?.results || pResp?.data || [];
              pResults.forEach((p) => {
                collected.push(p);
              });
            } catch (e) {
              console.warn("Failed to fetch plans for theme", th.id);
            }
          }
          setPlans(collected);
        })
        .catch(() => setPlans([]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ================= PROCESS DATA ================= */
  const processedData = useMemo(() => {
    return targetsData.map((row) => {
      const partnerName = row.partner?.name || "Unknown Partner";
      const planName = row.training_plan?.training_name || "—";
      const districtName = row.district?.district_name_en || "—";
      const themeName = row.theme || "—";
      const fYear = row.financial_year || "—";

      // These are directly provided by the updated backend serializer
      const targetCount = row.target_count || 0;
      const achievedCount = row.achievement_count || 0;
      const batchesCompleted = row.batches_completed || 0;

      const progressPct =
        targetCount > 0 ? Math.round((achievedCount / targetCount) * 100) : 0;

      return {
        ...row,
        partnerName,
        planName,
        districtName,
        themeName,
        fYear,
        targetCount,
        achievedCount,
        batchesCompleted,
        progressPct,
      };
    });
  }, [targetsData]);

  /* SURGICAL FIX: The backend handles filtering perfectly now! */
  const paginatedData = processedData;

  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));

  /* ---------------- Export Excel (Server Side) ---------------- */
  async function exportToExcel() {
    try {
      const endpoint = "/tms/training-partner-targets/";
      const themeString =
        roleKey === "smmu" && userThemes?.length > 0
          ? userThemes.join(",")
          : undefined;

      const response = await api.get(endpoint, {
        params: {
          ach: 1,
          year: financialYear,
          district: selectedDistrict || undefined,
          training_plan: selectedPlan || undefined,
          training_plan__type_of_training: selectedTrainingType || undefined,
          themes: themeString, // Fix: Ensure excel export applies user themes too!
          partner_name: searchPartner || undefined, // Fix: Search term
          export: "excel",
        },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Targets_Export_${financialYear}.xlsx`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to download Excel file.");
    }
  }

  /* ---------------- UI Render ---------------- */
  return (
    <div className="app-shell">
      <Header />
      <div className="content-area">
        <LeftNav
          collapsed={navCollapsed}
          onToggle={() => setNavCollapsed((v) => !v)}
        />
        <div className="main-area">
          <main
            style={{
              padding: 18,
              minHeight: "100vh",
            }}
          >
            <div
              style={{
                maxWidth: "100%",
                margin: "20px 20px",
              }}
            >
              {/* FILTERS & EXPORT COMPONENT */}
              <div
                style={{
                  marginBottom: 14,
                  background: "#fff",
                  padding: "16px",
                  borderRadius: "10px",
                  border: "2px solid #a7c6ed",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
                }}
              >
                <h4 style={{ margin: "0 0 12px 0", color: "#2b4e72" }}>
                  Filters & Export
                </h4>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (currentPage === 1) {
                      fetchTargetsWithAchievements(1);
                    } else {
                      setCurrentPage(1); // Will trigger useEffect fetch
                    }
                  }}
                  style={{
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap",
                    alignItems: "flex-end",
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#2b4e72",
                        marginBottom: "4px",
                      }}
                    >
                      Financial Year
                    </label>
                    <select
                      className="palette-input"
                      value={financialYear}
                      onChange={(e) => {
                        setFinancialYear(e.target.value);
                        setCurrentPage(1); // Reset page on filter change
                      }}
                      style={{
                        width: "160px",
                        padding: "8px",
                        borderRadius: "6px",
                        border: "1px solid #a7c6ed",
                      }}
                    >
                      <option value="2026-27">2026-27</option>
                    </select>
                  </div>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#2b4e72",
                        marginBottom: "4px",
                      }}
                    >
                      District
                    </label>
                    <select
                      className="palette-input"
                      value={selectedDistrict}
                      onChange={(e) => {
                        setSelectedDistrict(e.target.value);
                        setCurrentPage(1);
                      }}
                      style={{
                        width: "180px",
                        padding: "8px",
                        borderRadius: "6px",
                        border: "1px solid #a7c6ed",
                      }}
                    >
                      <option value="">-- All Districts --</option>
                      {districts.map((d) => (
                        <option
                          key={d.id || d.district_id}
                          value={d.id || d.district_id}
                        >
                          {d.district_name_en || d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#2b4e72",
                        marginBottom: "4px",
                      }}
                    >
                      Module / Plan
                    </label>
                    <select
                      className="palette-input"
                      value={selectedPlan}
                      onChange={(e) => {
                        setSelectedPlan(e.target.value);
                        setCurrentPage(1);
                      }}
                      style={{
                        width: "220px",
                        padding: "8px",
                        borderRadius: "6px",
                        border: "1px solid #a7c6ed",
                      }}
                    >
                      <option value="">-- All Modules --</option>
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.training_name || p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#2b4e72",
                        marginBottom: "4px",
                      }}
                    >
                      Type of Training
                    </label>

                    <select
                      value={selectedTrainingType}
                      onChange={(e) => {
                        setSelectedTrainingType(e.target.value);
                        setCurrentPage(1);
                      }}
                      style={{
                        width: "220px",
                        padding: "8px",
                        borderRadius: "6px",
                        border: "1px solid #a7c6ed",
                      }}
                    >
                      <option value="">All Training Types</option>

                      <option value="RES">Residential</option>

                      <option value="NON RES">Non-residential</option>

                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#2b4e72",
                        marginBottom: "4px",
                      }}
                    >
                      Search Partner
                    </label>
                    <input
                      type="text"
                      className="palette-input"
                      placeholder="Partner name..."
                      value={searchPartner}
                      onChange={(e) => {
                        setSearchPartner(e.target.value);
                      }}
                      style={{
                        width: "220px",
                        padding: "8px",
                        borderRadius: "6px",
                        border: "1px solid #a7c6ed",
                      }}
                    />
                  </div>

                  <div
                    style={{ marginLeft: "auto", display: "flex", gap: "8px" }}
                  >
                    <button
                      type="submit"
                      className="btnPrimary"
                      disabled={loading}
                    >
                      {loading ? "Fetching..." : "Fetch Data"}
                    </button>
                    <button
                      type="button"
                      className="btnView"
                      onClick={exportToExcel}
                      style={{ background: "#10b981" }}
                    >
                      Export Excel
                    </button>
                  </div>
                </form>
              </div>

              {/* HEADER */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: 12,
                  borderBottom: "2px solid #a7c6ed",
                  paddingBottom: 8,
                }}
              >
                <h2 style={{ margin: 0, color: "#2b4e72" }}>
                  Training Partners - Targets vs Achievement
                </h2>
              </div>

              {/* DATA TABLE & MOBILE CARDS */}
              <div
                style={{
                  background: "#fff",
                  padding: 14,
                  borderRadius: 10,
                  border: "2px solid #3d6ba6",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
                }}
              >
                <div
                  style={{
                    maxHeight: 520,
                    overflow: "auto",
                  }}
                >
                  <table className="training-table">
                    <thead>
                      <tr>
                        <th>S.No</th>
                        <th>Training Partner</th>
                        <th>Training Plan</th>
                        <th>District</th>
                        <th>Theme</th>
                        <th>Financial Year</th>
                        <th>Target</th>
                        <th>Achievement Count</th>
                        <th>Batches Completed</th>
                        <th>Progress</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading ? (
                        <tr>
                          <td
                            colSpan={7}
                            style={{ textAlign: "center", padding: "20px" }}
                          >
                            Loading data...
                          </td>
                        </tr>
                      ) : paginatedData.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            style={{ textAlign: "center", padding: "20px" }}
                          >
                            No targets found.
                          </td>
                        </tr>
                      ) : (
                        paginatedData.map((r, index) => (
                          <tr key={r.id}>
                            <td>
                              {(currentPage - 1) * rowsPerPage + index + 1}
                            </td>

                            <td>
                              <span className="partner-name">
                                {r.partnerName}
                              </span>
                            </td>

                            <td>{r.planName}</td>

                            <td>{r.districtName}</td>

                            <td>{r.themeName}</td>

                            <td>{r.fYear}</td>

                            <td>{r.targetCount}</td>

                            <td>{r.achievedCount}</td>

                            <td>{r.batchesCompleted}</td>

                            <td>
                              <span
                                className={`progress-badge ${
                                  r.progressPct >= 80
                                    ? "progress-good"
                                    : r.progressPct > 0
                                      ? "progress-mid"
                                      : "progress-zero"
                                }`}
                              >
                                {r.progressPct}%
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>

                  {/* MOBILE CARD VIEW */}
                  <div className="mobile-card-list">
                    {loading ? (
                      <div
                        className="mobile-card"
                        style={{ textAlign: "center" }}
                      >
                        Loading...
                      </div>
                    ) : paginatedData.length === 0 ? (
                      <div
                        className="mobile-card"
                        style={{ textAlign: "center" }}
                      >
                        No targets found
                      </div>
                    ) : (
                      paginatedData.map((r, index) => (
                        <div key={r.id} className="mobile-card">
                          <div
                            style={{
                              fontSize: "15px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "8px",
                            }}
                          >
                            <span
                              style={{ color: "#64748b", marginRight: "6px" }}
                            >
                              #{(currentPage - 1) * rowsPerPage + index + 1}
                            </span>
                            {r.partnerName}
                          </div>
                          <div>
                            <strong>Plan:</strong> {r.planName}
                          </div>
                          <div>
                            <strong>District:</strong> {r.districtName}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              marginTop: "8px",
                              paddingTop: "8px",
                              borderTop: "1px solid #e2e8f0",
                            }}
                          >
                            <div>
                              <strong>Target:</strong> {r.targetCount}
                            </div>
                            <div>
                              <strong>Achieved:</strong> {r.achievedCount}
                            </div>
                            <div>
                              <strong>Progress:</strong> {r.progressPct}%
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* PAGINATION CONTROLS */}
                  {!loading && paginatedData.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: 12,
                      }}
                    >
                      <div style={{ color: "#2b4e72", fontSize: 14 }}>
                        Page {currentPage} of {totalPages || 1}
                      </div>

                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          className="btnPage"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage((p) => p - 1)}
                        >
                          Prev
                        </button>

                        {[...Array(totalPages)].map((_, i) => {
                          const pageNum = i + 1;
                          if (
                            pageNum === 1 ||
                            pageNum === totalPages ||
                            (pageNum >= currentPage - 1 &&
                              pageNum <= currentPage + 1)
                          ) {
                            return (
                              <button
                                key={pageNum}
                                className={`btnPage ${currentPage === pageNum ? "activePage" : ""}`}
                                onClick={() => setCurrentPage(pageNum)}
                              >
                                {pageNum}
                              </button>
                            );
                          }
                          if (
                            pageNum === currentPage - 2 ||
                            pageNum === currentPage + 2
                          ) {
                            return (
                              <span
                                key={pageNum}
                                style={{
                                  alignSelf: "center",
                                  color: "#64748b",
                                }}
                              >
                                ...
                              </span>
                            );
                          }
                          return null;
                        })}

                        <button
                          className="btnPage"
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage((p) => p + 1)}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* CSS */}
            <style>{`
          /* BUTTON */
          .btnPrimary{
            background:#3d6ba6;
            color:#fff;
            border:none;
            border-radius:6px;
            padding:6px 14px;
            cursor:pointer;
            transition:all .25s ease;
          }

          .btnPrimary:hover{
            transform:translateY(-2px);
            box-shadow:0 4px 8px rgba(0,0,0,0.15);
          }

          /* VIEW/EXPORT BUTTON */
          .btnView{
            background:#5a8cc2;
            color:#fff;
            border:none;
            border-radius:6px;
            padding:6px 14px;
            cursor:pointer;
            transition:all .25s ease;
          }

          .btnView:hover{
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.15);
          }

          /* TABLE */
          .training-table{
            width:100%;
            border-collapse:collapse;
            font-size:14px;
          }

          /* HEADER */
          .training-table thead{
            background:#3d6ba6;
            color:white;
          }

          .training-table th{
            padding:10px;
            text-align:left;
            font-weight:600;
          }

          /* BODY */
          .training-table td{
            padding:12px 10px;
            border-bottom:1px solid #e4ecf5;
          }

          /* ROW BACKGROUND */
          .training-table tbody tr{
            background:#f8fbff;
          }

          /* ALTERNATE ROW */
          .training-table tbody tr:nth-child(even){
            background:#edf4fb;
          }

          /* HOVER */
          .training-table tbody tr:hover{
            background:#e4ecf5;
            transition:background .2s;
          }

          /* PAGINATION BUTTON */
          .btnPage{
            background:#e4ecf5;
            border:none;
            padding:6px 10px;
            border-radius:6px;
            cursor:pointer;
            color:#2b4e72;
            transition:all .2s ease;
          }

          .btnPage:hover:not(:disabled){
            background:#a7c6ed;
          }

          .btnPage:disabled{
            opacity:0.5;
            cursor:not-allowed;
          }

          /* ACTIVE PAGE */
          .activePage{
            background:#3d6ba6;
            color:#fff;
          }

          /* HEADER */
          .dashboard-header {
            display: flex;
            align-items: center;
            margin-bottom: 16px;
          }

          .dashboard-title {
            margin-top: 25px;
            margin-left: 30px;
            color: #2b4e72;
          }

          /* ========================= */
          /* MOBILE CARD SYSTEM */
          /* ========================= */
          .mobile-card-list{
            display:none;
          }

         
          `}</style>
          </main>
          <Footer />
        </div>
      </div>
      <style>{`.content-area {
  display: flex;
  flex: 1;

/* =========================================
   RESPONSIVE DESIGN
========================================= */

/* LARGE DESKTOP */
@media (min-width: 1400px) {
  .main-area main {
    padding: 24px 30px !important;
  }

  .main-area main > div {
    max-width: 1700px !important;
    margin: 20px auto !important;
  }

  .training-table {
    font-size: 15px;
  }

  .training-table th,
  .training-table td {
    padding: 14px 12px;
  }
}

/* LAPTOP */
@media (max-width: 1200px) {
  .main-area main {
    padding: 16px !important;
  }

  .main-area main > div {
    margin: 15px auto !important;
  }

  .training-table {
    font-size: 13px;
  }

  .training-table th,
  .training-table td {
    padding: 10px 8px;
  }

  .dashboard-title {
    margin-left: 15px;
  }
}

/* TABLET / SMALL LAPTOP */
@media (max-width: 1024px) {
  .main-area main {
    padding: 14px !important;
  }

  .main-area main > div {
    margin: 12px auto !important;
  }

  .main-area main form {
    gap: 12px;
  }

  .main-area main form > div {
    min-width: 160px;
  }

  .main-area main form select,
  .main-area main form input {
    width: 100% !important;
    max-width: 100%;
    box-sizing: border-box;
  }

  .main-area main form > div:last-child {
    margin-left: 0 !important;
  }

  .training-table {
    min-width: 950px;
  }

  .dashboard-title {
    margin-left: 10px;
    font-size: 22px;
  }
}

/* TABLET */
@media (max-width: 900px) {
  .main-area main {
    padding: 12px !important;
  }

  .main-area main > div {
    margin: 10px auto !important;
  }

  .main-area main form {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    align-items: end;
  }

  .main-area main form > div {
    min-width: 0;
    width: 100%;
  }

  .main-area main form select,
  .main-area main form input {
    width: 100% !important;
    box-sizing: border-box;
  }

  .main-area main form > div:last-child {
    grid-column: 1 / -1;
    display: flex !important;
    justify-content: flex-start;
    flex-wrap: wrap;
    margin-left: 0 !important;
  }

  .main-area main form > div:last-child button {
    flex: 1;
    min-height: 38px;
  }

  .training-table {
    display: none !important;
  }

  .mobile-card-list {
    display: block !important;
  }

  .mobile-card {
    padding: 14px;
  }

  .dashboard-title {
    margin-left: 0;
    font-size: 20px;
  }

  .main-area main > div > div:nth-child(2) {
    padding: 12px !important;
  }

  .main-area main > div > div:nth-child(2) > div:last-child {
    flex-wrap: wrap;
    gap: 10px;
  }
}

/* MOBILE */
@media (max-width: 600px) {
  .main-area main {
    padding: 8px !important;
    min-height: auto !important;
  }

  .main-area main > div {
    margin: 8px auto !important;
  }

  .main-area main > div > div:first-child {
    padding: 12px !important;
    border-radius: 8px;
  }

  .main-area main form {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .main-area main form > div {
    width: 100%;
  }

  .main-area main form label {
    font-size: 12px !important;
  }

  .main-area main form select,
  .main-area main form input {
    width: 100% !important;
    min-height: 38px;
    font-size: 13px;
  }

  .main-area main form > div:last-child {
    grid-column: auto;
    flex-direction: column;
    width: 100%;
    gap: 8px !important;
  }

  .main-area main form > div:last-child button {
    width: 100%;
    flex: none;
    padding: 10px;
  }

  .dashboard-title {
    margin: 5px 0 !important;
    font-size: 17px;
    line-height: 1.4;
  }

  .main-area main > div > div:nth-child(2) {
    padding: 10px !important;
    border-radius: 8px;
  }

  .mobile-card {
    padding: 12px;
    font-size: 13px;
    margin-bottom: 10px;
  }

  .mobile-card > div:last-child {
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12px;
  }

  .mobile-card > div:last-child > div {
    flex: 1;
    min-width: 65px;
  }

  .main-area main > div > div:nth-child(2) > div:last-child {
    flex-direction: column;
    align-items: stretch !important;
    gap: 12px;
  }

  .main-area main > div > div:nth-child(2) > div:last-child > div:last-child {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 5px;
  }

  .btnPage {
    padding: 7px 9px;
    font-size: 12px;
  }
}

/* SMALL MOBILE */
@media (max-width: 400px) {
  .main-area main {
    padding: 5px !important;
  }

  .main-area main > div {
    margin: 5px auto !important;
  }

  .main-area main > div > div:first-child {
    padding: 10px !important;
  }

  .main-area main form {
    gap: 8px;
  }

  .main-area main form select,
  .main-area main form input {
    font-size: 12px;
    padding: 7px !important;
  }

  .main-area main form > div:last-child button {
    font-size: 12px;
    padding: 9px;
  }

  .dashboard-title {
    font-size: 15px;
  }

  .mobile-card {
    padding: 10px;
    font-size: 12px;
  }

  .mobile-card > div:first-child {
    font-size: 13px !important;
  }

  .mobile-card > div:last-child {
    font-size: 11px;
  }

  .btnPage {
    padding: 6px 7px;
    font-size: 11px;
  }
}

/* GENERAL OVERFLOW FIX */
.main-area,
.main-area main,
.main-area main > div {
  min-width: 0;
  box-sizing: border-box;
}

.mobile-card-list {
  width: 100%;
  box-sizing: border-box;
}

.mobile-card {
  overflow-wrap: anywhere;
  box-sizing: border-box;
}

}`}</style>
    </div>
  );
}

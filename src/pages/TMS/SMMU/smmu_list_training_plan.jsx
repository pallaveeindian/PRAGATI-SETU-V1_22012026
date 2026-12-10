// src/pages/TMS/SMMU/smmu_list_training_plan.jsx
import React, { useEffect, useMemo, useState, useContext } from "react";
import Header from "../layout/header";
import Footer from "../layout/footer";
import TmsLeftNav from "../layout/tms_LeftNav";
import { AuthContext } from "../../../contexts/AuthContext";
import { TMS_API, LOOKUP_API } from "../../../api/axios";
import { useNavigate } from "react-router-dom";
import { getCanonicalRole } from "../../../utils/roleUtils";
import { ROLE_WELCOME_MESSAGES } from "../../../utils/roleUtils";

const GEOSCOPE_KEY = "ps_user_geoscope";

export default function SmmuListTrainingPlan() {
  const { user } = useContext(AuthContext) || {};
  const roleKey = getCanonicalRole(user);
  const roleMessage = ROLE_WELCOME_MESSAGES[roleKey] || "Dashboard";

  const navigate = useNavigate();

  const [navCollapsed, setNavCollapsed] = useState(false);
  const [effectiveUserId, setEffectiveUserId] = useState(null);

  const [loading, setLoading] = useState({
    plans: false,
    refresh: false,
  });

  const [themes, setThemes] = useState([]);
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [filteredPlans, setFilteredPlans] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const pageSize = 10;

  // ----------------------------------------
  // RESOLVE USER ID
  // ----------------------------------------

  async function resolveUserId() {
    const candidate = user?.id ?? user?.user_id ?? user?.TH_urid ?? null;

    if (candidate) {
      setEffectiveUserId(candidate);
      return candidate;
    }

    try {
      const raw = window.localStorage.getItem(GEOSCOPE_KEY);

      if (raw) {
        const parsed = JSON.parse(raw);

        if (parsed && parsed.user_id) {
          setEffectiveUserId(parsed.user_id);
          return parsed.user_id;
        }
      }
    } catch (e) {}

    const uid = user?.id ?? user?.user_id ?? null;

    if (uid) {
      try {
        setLoading((s) => ({
          ...s,
          refresh: true,
        }));

        const res = await LOOKUP_API.userGeoscopeByUserId(uid);
        const payload = res?.data ?? res;

        if (payload) {
          try {
            window.localStorage.setItem(GEOSCOPE_KEY, JSON.stringify(payload));
          } catch (e) {}

          if (payload.user_id) {
            setEffectiveUserId(payload.user_id);
            return payload.user_id;
          }
        }
      } catch (e) {
      } finally {
        setLoading((s) => ({
          ...s,
          refresh: false,
        }));
      }
    }

    setEffectiveUserId(uid);
    return uid;
  }

  // ----------------------------------------
  // FETCH THEMES + PLANS
  // ----------------------------------------

  async function fetchTrainingPlans() {
    try {
      setLoading((s) => ({
        ...s,
        plans: true,
      }));

      const expert = effectiveUserId || user?.id || user?.user_id || null;

      // --------------------------------
      // FETCH ONLY SMMU THEMES
      // --------------------------------

      const themesResp = await TMS_API.trainingThemes.list({
        expert,
        limit: 200,
      });

      const themesData = themesResp?.data ?? themesResp;
      const themeResults = themesData?.results || [];

      setThemes(themeResults);

      // --------------------------------
      // FETCH PLANS OF THOSE THEMES
      // --------------------------------

      const collectedPlans = [];

      for (const th of themeResults) {
        try {
          const params = {
            theme: th.id,
            limit: 1000, // Fetch all records for frontend pagination
          };

          const plansResp = await TMS_API.trainingPlans.list(params);
          const plansData = plansResp?.data ?? plansResp;
          const results = plansData?.results || [];

          results.forEach((p) => {
            collectedPlans.push({
              id: p.id,
              training_name: p.training_name,
              type_of_training: p.type_of_training,
              level_of_training: p.level_of_training,
              no_of_days: p.no_of_days,
              theme_name: th.theme_name,
              raw: p,
            });
          });
        } catch (err) {
          console.warn("Failed fetching plans for theme", th.id);
        }
      }

      setTrainingPlans(collectedPlans);
    } catch (error) {
      console.error("Failed to fetch training plans", error);
      setTrainingPlans([]);
    } finally {
      setLoading((s) => ({
        ...s,
        plans: false,
      }));
    }
  }

  // ----------------------------------------
  // DELETE HANDLER (Cascades Scopes then Plan)
  // ----------------------------------------

  async function handleDeletePlan(planId) {
    if (!window.confirm("Are you sure you want to delete this training plan?"))
      return;

    setLoading((s) => ({ ...s, plans: true }));
    try {
      // 1. Delete associated TRPUserScope rows to clean up
      const scopeResp = await TMS_API.trpUserScopes.list({
        training_id: planId,
        limit: 100,
      });
      const scopes = scopeResp?.data?.results || scopeResp?.data || [];
      for (const sc of scopes) {
        await TMS_API.trpUserScopes.destroy(sc.id);
      }

      // 2. Delete the Training Plan
      await TMS_API.trainingPlans.destroy(planId);

      // 3. Refresh list
      fetchTrainingPlans();
    } catch (error) {
      console.error("Failed to delete training plan", error);
      alert("Failed to delete training plan.");
      setLoading((s) => ({ ...s, plans: false }));
    }
  }

  // ----------------------------------------
  // INITIAL LOAD
  // ----------------------------------------

  useEffect(() => {
    (async () => {
      await resolveUserId();
    })();
  }, []);

  useEffect(() => {
    if (effectiveUserId) {
      fetchTrainingPlans();
    }
    // eslint-disable-next-line
  }, [effectiveUserId]);

  // ----------------------------------------
  // FRONTEND SEARCH + PAGINATION
  // ----------------------------------------

  // 1. Local Search Filter
  const localFilteredPlans = useMemo(() => {
    if (!search || !search.trim()) return trainingPlans;
    const q = search.toLowerCase().trim();
    return trainingPlans.filter(
      (p) =>
        (p.training_name && p.training_name.toLowerCase().includes(q)) ||
        (p.theme_name && p.theme_name.toLowerCase().includes(q)) ||
        (p.level_of_training &&
          p.level_of_training.toLowerCase().includes(q)) ||
        (p.type_of_training && p.type_of_training.toLowerCase().includes(q)),
    );
  }, [trainingPlans, search]);

  // Reset page to 1 when search changes
  useEffect(() => {
    setPage(1);
  }, [search]);

  // 2. Pagination Math based on filtered results
  const totalPages = useMemo(() => {
    return Math.ceil(localFilteredPlans.length / pageSize) || 1;
  }, [localFilteredPlans, pageSize]);

  // 3. Final Array to Render
  const paginatedPlans = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return localFilteredPlans.slice(startIndex, startIndex + pageSize);
  }, [localFilteredPlans, page, pageSize]);

  // ----------------------------------------
  // UI
  // ----------------------------------------

  return (
    <>
      <style>{`
        .smmu-page-wrapper {
          min-height: 100vh;
          background: #f4f6f9;
          display: flex;
          flex-direction: column;
        }

        .content-area {
        display: flex;
        flex: 1;
        }

        .main-area {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        }

        .smmu-main-content {
        flex: 1;
        overflow-y: auto;
        padding: 24px;
        min-width: 0;
        }

        .smmu-page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          gap: 16px;
          flex-wrap: wrap;
        }

        .smmu-page-title {
          font-size: 28px;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
        }

        .smmu-page-subtitle {
          font-size: 14px;
          color: #6b7280;
          margin-top: 4px;
        }

        .create-btn {
          background: #003385;
          color: white;
          border: none;
          padding: 12px 18px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
          transition: 0.2s;
        }

        .create-btn:hover {
          background: #fff;
          color: #003385;
          border: 1px solid #003385;
        }

        .search-box-wrapper {
          background: white;
          border-radius: 12px;
          padding: 18px;
          margin-bottom: 24px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.05);
          border: 1px solid #e5e7eb;
        }

        .search-form {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .search-input {
          flex: 1;
          min-width: 250px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 12px 14px;
          font-size: 14px;
          outline: none;
        }

        .search-input:focus {
          border-color: #2563eb;
        }

        .search-btn {
          background: #111827;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 12px 18px;
          cursor: pointer;
          font-weight: 600;
        }

        .search-btn:hover {
          background: black;
        }

        .table-wrapper {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #e5e7eb;
          box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }

        .table-scroll {
          overflow-x: auto;
        }

        .training-table {
          width: 100%;
          border-collapse: collapse;
        }

        .training-table thead {
          background: #f3f4f6;
        }

        .training-table th {
          text-align: left;
          padding: 14px 16px;
          font-size: 14px;
          font-weight: 700;
          color: #374151;
          border-bottom: 1px solid #e5e7eb;
        }

        .training-table td {
          padding: 14px 16px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 14px;
          color: #374151;
        }

        .training-table tbody tr:hover {
          background: #f9fafb;
        }

        .loading-row,
        .empty-row {
          text-align: center;
          padding: 40px !important;
          color: #6b7280;
        }

        .pagination-wrapper {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          background: #f9fafb;
          border-top: 1px solid #e5e7eb;
          flex-wrap: wrap;
          gap: 12px;
        }

        .pagination-info {
          font-size: 14px;
          color: #6b7280;
        }

        .pagination-buttons {
          display: flex;
          gap: 10px;
        }

        .pagination-btn {
          padding: 10px 16px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          background: #003385;
          color: white;
          cursor: pointer;
          font-size: 14px;
        }

        .pagination-btn:hover:not(:disabled) {
          background: #f3f4f6;
          color: #003385;
        }

        .pagination-btn:disabled {
          cursor: not-allowed;
          opacity: 0.5;
        }
        
        .action-btn {
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid transparent;
        }
        .edit-btn {
          background: #eef2ff;
          color: #1d4ed8;
          border-color: #bfdbfe;
        }
        .edit-btn:hover { background: #dbeafe; }
        .del-btn {
          background: #fef2f2;
          color: #b91c1c;
          border-color: #fecaca;
        }
        .del-btn:hover { background: #fee2e2; }
        .action-flex {
          display: flex;
          gap: 8px;
        }

/* =========================================
   RESPONSIVE DESIGN
========================================= */

/* LARGE DESKTOP */
@media (min-width: 1400px) {
  .smmu-main-content {
    padding: 30px 36px;
  }

  .smmu-page-title {
    font-size: 30px;
  }

  .search-box-wrapper {
    padding: 22px;
  }

  .training-table th,
  .training-table td {
    padding: 16px 18px;
    font-size: 14px;
  }

  .create-btn {
    padding: 13px 22px;
    font-size: 15px;
  }
}

/* LAPTOP */
@media (max-width: 1200px) {
  .smmu-main-content {
    padding: 22px;
  }

  .smmu-page-title {
    font-size: 26px;
  }

  .training-table {
    min-width: 850px;
  }

  .training-table th,
  .training-table td {
    padding: 12px;
    font-size: 13px;
  }

  .search-input {
    min-width: 200px;
  }
}

/* TABLET / SMALL LAPTOP */
@media (max-width: 1024px) {
  .smmu-main-content {
    padding: 20px;
  }

  .smmu-page-header {
    gap: 12px;
  }

  .smmu-page-title {
    font-size: 24px;
  }

  .create-btn {
    padding: 11px 15px;
    font-size: 13px;
  }

  .search-box-wrapper {
    padding: 15px;
  }

  .training-table {
    min-width: 800px;
  }

  .pagination-wrapper {
    padding: 14px;
  }
}

/* TABLET */
@media (max-width: 900px) {
  .smmu-main-content {
    padding: 16px;
  }

  .smmu-page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .smmu-page-title {
    font-size: 23px;
  }

  .create-btn {
    width: 100%;
    max-width: 260px;
  }

  .search-box-wrapper {
    padding: 14px;
  }

  .search-form {
    flex-direction: column;
    gap: 10px;
  }

  .search-input {
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .search-btn {
    width: 100%;
  }

  .table-wrapper {
    border-radius: 10px;
  }

  .table-scroll {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .training-table {
    min-width: 780px;
  }

  .pagination-wrapper {
    flex-direction: column;
    align-items: stretch;
  }

  .pagination-info {
    text-align: center;
  }

  .pagination-buttons {
    width: 100%;
  }

  .pagination-btn {
    flex: 1;
  }
}

/* MOBILE */
@media (max-width: 600px) {
  .smmu-main-content {
    padding: 12px;
  }

  .smmu-page-header {
    margin-bottom: 16px;
    gap: 12px;
  }

  .smmu-page-title {
    font-size: 21px;
    line-height: 1.3;
  }

  .smmu-page-subtitle {
    font-size: 12px;
  }

  .create-btn {
    width: 100%;
    max-width: none;
    padding: 11px 14px;
    font-size: 13px;
  }

  .search-box-wrapper {
    padding: 12px;
    margin-bottom: 16px;
  }

  .search-input {
    padding: 11px 12px;
    font-size: 13px;
  }

  .search-btn {
    padding: 11px;
    font-size: 13px;
  }

  .training-table {
    min-width: 750px;
  }

  .training-table th,
  .training-table td {
    padding: 10px;
    font-size: 12px;
    white-space: nowrap;
  }

  .action-flex {
    gap: 6px;
  }

  .action-btn {
    padding: 6px 9px;
    font-size: 12px;
  }

  .pagination-wrapper {
    padding: 12px;
    gap: 10px;
  }

  .pagination-info {
    font-size: 12px;
  }

  .pagination-btn {
    padding: 9px 10px;
    font-size: 12px;
  }

  .loading-row,
  .empty-row {
    padding: 25px !important;
  }
}

/* SMALL MOBILE */
@media (max-width: 400px) {
  .smmu-main-content {
    padding: 10px;
  }

  .smmu-page-title {
    font-size: 19px;
  }

  .create-btn {
    padding: 10px;
    font-size: 12px;
  }

  .search-box-wrapper {
    padding: 10px;
  }

  .search-input {
    font-size: 12px;
  }

  .search-btn {
    font-size: 12px;
  }

  .training-table {
    min-width: 700px;
  }

  .training-table th,
  .training-table td {
    padding: 9px;
    font-size: 11px;
  }

  .action-btn {
    padding: 5px 7px;
    font-size: 11px;
  }

  .pagination-wrapper {
    padding: 10px;
  }

  .pagination-buttons {
    gap: 7px;
  }

  .pagination-btn {
    padding: 8px 6px;
    font-size: 11px;
  }
}

/* GENERAL OVERFLOW FIX */
.smmu-page-wrapper,
.content-area,
.main-area {
  min-width: 0;
  max-width: 100%;
}

.smmu-main-content {
  box-sizing: border-box;
}

.table-wrapper {
  max-width: 100%;
}

.table-scroll {
  max-width: 100%;
}

      `}</style>

      <div className="app-shell smmu-page-wrapper">
        <Header />

        <div className="content-area">
          <TmsLeftNav
            collapsed={navCollapsed}
            onToggle={() => setNavCollapsed((v) => !v)}
          />

          <div className="main-area">
            <main className="smmu-main-content">
              {/* HEADER */}

              <div className="smmu-page-header">
                <div>
                  <h1 className="smmu-page-title">All Training Modules</h1>
                </div>

                <button
                  className="create-btn"
                  onClick={() => navigate("/tms/smmu/create-training-plan")}
                >
                  + Create Training Plan
                </button>
              </div>

              {/* SEARCH */}

              <div className="search-box-wrapper">
                <form
                  className="search-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPage(1); // Frontend filter updates automatically via useMemo
                  }}
                >
                  <input
                    type="text"
                    placeholder="Search training name, type, level, theme..."
                    className="search-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  <button type="submit" className="search-btn">
                    Search
                  </button>
                </form>
              </div>

              {/* TABLE */}

              <div className="table-wrapper">
                <div className="table-scroll">
                  <table className="training-table">
                    <thead>
                      <tr>
                        <th>S.No.</th>
                        <th>Training Name</th>
                        <th>Theme</th>
                        <th>Type</th>
                        <th>Level</th>
                        <th>No. of Days</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading.plans ? (
                        <tr>
                          <td colSpan="7" className="loading-row">
                            Loading training plans...
                          </td>
                        </tr>
                      ) : trainingPlans.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="empty-row">
                            No training plans found.
                          </td>
                        </tr>
                      ) : (
                        paginatedPlans.map((plan, index) => (
                          <tr key={plan.id}>
                            <td>{(page - 1) * pageSize + index + 1}</td>
                            <td>{plan.training_name || "-"}</td>
                            <td>{plan.theme_name || "-"}</td>
                            <td>{plan.type_of_training || "-"}</td>
                            <td>{plan.level_of_training || "-"}</td>
                            <td>{plan.no_of_days || "-"}</td>
                            <td>
                              <div className="action-flex">
                                <button
                                  className="action-btn edit-btn"
                                  onClick={() =>
                                    navigate("/tms/smmu/create-training-plan", {
                                      state: { editPlan: plan.raw },
                                    })
                                  }
                                >
                                  Edit
                                </button>
                                <button
                                  className="action-btn del-btn"
                                  onClick={() => handleDeletePlan(plan.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION */}

                <div className="pagination-wrapper">
                  <div className="pagination-info">
                    Showing page {page} of {totalPages || 1}
                  </div>

                  <div className="pagination-buttons">
                    <button
                      className="pagination-btn"
                      disabled={page <= 1}
                      onClick={() => setPage((prev) => prev - 1)}
                    >
                      Previous
                    </button>

                    <button
                      className="pagination-btn"
                      disabled={page >= totalPages}
                      onClick={() => setPage((prev) => prev + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </main>

            <Footer />
          </div>
        </div>
      </div>
      <style>{`.content-area {
        display: flex;
        flex: 1;
      }`}</style>
    </>
  );
}

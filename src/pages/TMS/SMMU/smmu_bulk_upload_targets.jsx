// src/pages/TMS/SMMU/smmu_bulk_upload_targets.jsx
import React, { useEffect, useState, useContext, useRef } from "react";
import Header from "../layout/header";
import Footer from "../layout/footer";
import LeftNav from "../layout/tms_LeftNav";
import { AuthContext } from "../../../contexts/AuthContext";
import { TMS_API, LOOKUP_API } from "../../../api/axios";

const GEOSCOPE_KEY = "ps_user_geoscope";

// =============================================
// RESPONSIVE STYLES
// =============================================

const responsiveStyles = `
/* BASE STYLES */
.bulk-target-page {
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
}

.bulk-target-page,
.bulk-target-page * {
  box-sizing: border-box;
}

.bulk-target-content {
  display: flex;
  flex: 1;
  width: 100%;
  min-width: 0;
  align-items: stretch;
}

.bulk-target-main {
  flex: 1;
  min-width: 0;
  width: 100%;
  overflow-x: hidden;
}

.bulk-target-main-content {
  width: 100%;
  min-width: 0;
  padding: 18px;
}

.bulk-target-container {
  width: 100%;
  max-width: 1600px;
  margin: 20px auto;
  padding: 16px;
}

/* HEADER */
.bulk-target-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  padding: 12px 16px;
  background: #e4ecf5;
  border: 1px solid #a7c6ed;
  border-radius: 8px;
}

.bulk-target-heading {
  flex: 1;
  min-width: 0;
}

.bulk-target-heading h3 {
  margin: 0;
  color: #2b4e72;
  font-size: 21px;
}

.bulk-target-heading p {
  margin: 4px 0 0;
  color: #5a8cc2;
  font-size: 13px;
  line-height: 1.5;
}

.bulk-target-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-shrink: 0;
}

.bulk-target-actions button {
  padding: 9px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: 0.2s ease;
}

.bulk-download-btn {
  background: #fff;
  color: #3d6ba6;
  border: 1px solid #3d6ba6;
}

.bulk-download-btn:hover {
  background: #edf4fc;
}

.bulk-upload-btn {
  background: #3d6ba6;
  color: #fff;
  border: 1px solid #3d6ba6;
}

.bulk-upload-btn:hover {
  background: #2b4e72;
}

.bulk-upload-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.bulk-hidden-input {
  display: none;
}

/* INSTRUCTIONS */
.bulk-target-instructions {
  background: #f7fbff;
  border: 1px solid #c9ddf5;
  border-radius: 8px;
  padding: 14px 18px;
  margin-bottom: 18px;
}

.bulk-target-instructions h4 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #2b4e72;
  font-size: 16px;
}

.bulk-target-instructions ul {
  margin: 0;
  padding-left: 20px;
  color: #4b6480;
  font-size: 13px;
  line-height: 1.8;
}

.bulk-target-instructions li {
  margin-bottom: 3px;
  overflow-wrap: anywhere;
}

/* MESSAGES */
.bulk-target-message {
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 16px;
  overflow-wrap: anywhere;
}

.bulk-target-message.success {
  background: #e6f4ea;
  color: #28a745;
  border: 1px solid #28a745;
}

.bulk-target-message.error {
  background: #fdecea;
  color: #d9534f;
  border: 1px solid #d9534f;
}

.bulk-target-message ul {
  margin: 8px 0 0;
  padding-left: 20px;
  font-size: 13px;
}

/* REFERENCE TABLE GRID */
.bulk-target-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-top: 20px;
  width: 100%;
  min-width: 0;
}

.bulk-target-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.05);
  border: 1px solid #a7c6ed;
  min-width: 0;
  max-height: 600px;
  display: flex;
  flex-direction: column;
}

.bulk-target-card h5 {
  color: #2b4e72;
  margin: 0 0 12px;
  font-size: 15px;
}

.bulk-target-table-wrapper {
  overflow: auto;
  flex: 1;
  min-height: 0;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  width: 100%;
}

.bulk-target-card table {
  width: 100%;
  border-collapse: collapse;
  min-width: 250px;
}

.bulk-target-card th {
  background: #e4ecf5;
  padding: 10px;
  text-align: left;
  color: #2b4e72;
  position: sticky;
  top: 0;
  z-index: 1;
  white-space: nowrap;
}

.bulk-target-card td {
  padding: 8px 10px;
  border-bottom: 1px solid #f1f3f5;
  font-size: 13px;
  color: #333;
  overflow-wrap: anywhere;
}

.bulk-target-card tr:hover td {
  background: #f7fbff;
}

.bulk-theme-name {
  font-size: 11px;
  color: #666;
  margin-top: 3px;
}

.bulk-target-loading {
  padding: 20px;
  text-align: center;
  color: #5a8cc2;
}

/* LARGE DESKTOP */
@media (min-width: 1400px) {
  .bulk-target-main-content {
    padding: 22px;
  }

  .bulk-target-container {
    max-width: 1700px;
  }

  .bulk-target-grid {
    gap: 22px;
  }

  .bulk-target-card {
    padding: 18px;
  }
}

/* LAPTOP */
@media (max-width: 1200px) {
  .bulk-target-main-content {
    padding: 14px;
  }

  .bulk-target-container {
    padding: 12px;
  }

  .bulk-target-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  .bulk-target-card {
    max-height: 500px;
  }

  .bulk-target-header {
    gap: 12px;
  }
}

/* TABLET / SMALL LAPTOP */
@media (max-width: 1024px) {
  .bulk-target-content {
    min-width: 0;
  }

  .bulk-target-main {
    min-width: 0;
    flex: 1;
  }

  .bulk-target-main-content {
    padding: 12px;
  }

  .bulk-target-container {
    padding: 10px;
    margin: 10px auto;
  }

  .bulk-target-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .bulk-target-card {
    padding: 12px;
    max-height: 480px;
  }

  .bulk-target-header {
    flex-wrap: wrap;
  }
}

/* TABLET */
@media (max-width: 900px) {
  .bulk-target-grid {
    grid-template-columns: 1fr;
  }

  .bulk-target-card {
    max-height: 450px;
  }

  .bulk-target-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .bulk-target-heading {
    width: 100%;
  }

  .bulk-target-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .bulk-target-actions button {
    flex: 1;
  }

  .bulk-target-instructions {
    padding: 12px;
  }
}

/* MOBILE */
@media (max-width: 600px) {
  .bulk-target-main-content {
    padding: 8px;
  }

  .bulk-target-container {
    padding: 6px;
    margin: 8px auto;
  }

  .bulk-target-header {
    padding: 12px;
    gap: 12px;
  }

  .bulk-target-heading h3 {
    font-size: 18px;
  }

  .bulk-target-heading p {
    font-size: 12px;
  }

  .bulk-target-actions {
    flex-direction: column;
    width: 100%;
    gap: 8px;
  }

  .bulk-target-actions button {
    width: 100%;
    min-height: 40px;
    flex: none;
    font-size: 13px;
  }

  .bulk-target-instructions {
    padding: 12px;
  }

  .bulk-target-instructions h4 {
    font-size: 15px;
  }

  .bulk-target-instructions ul {
    padding-left: 18px;
    font-size: 12px;
    line-height: 1.7;
  }

  .bulk-target-grid {
    grid-template-columns: 1fr;
    gap: 14px;
    margin-top: 14px;
  }

  .bulk-target-card {
    padding: 10px;
    max-height: 380px;
  }

  .bulk-target-card h5 {
    font-size: 14px;
  }

  .bulk-target-card table {
    min-width: 300px;
  }

  .bulk-target-card th,
  .bulk-target-card td {
    padding: 8px 6px;
    font-size: 12px;
  }

  .bulk-target-message {
    padding: 10px;
    font-size: 13px;
  }
}

/* SMALL MOBILE */
@media (max-width: 400px) {
  .bulk-target-main-content {
    padding: 5px;
  }

  .bulk-target-container {
    padding: 5px;
  }

  .bulk-target-header {
    padding: 10px;
  }

  .bulk-target-heading h3 {
    font-size: 16px;
  }

  .bulk-target-heading p {
    font-size: 11px;
  }

  .bulk-target-actions button {
    font-size: 12px;
    padding: 8px;
  }

  .bulk-target-instructions {
    padding: 10px;
  }

  .bulk-target-instructions h4 {
    font-size: 14px;
  }

  .bulk-target-instructions ul {
    font-size: 11px;
    line-height: 1.65;
  }

  .bulk-target-card {
    padding: 8px;
  }

  .bulk-target-card table {
    min-width: 280px;
  }

  .bulk-target-card th,
  .bulk-target-card td {
    padding: 7px 5px;
    font-size: 11px;
  }
}

/* PREVENT HORIZONTAL PAGE OVERFLOW */
.bulk-target-page {
  max-width: 100%;
}

.bulk-target-main img,
.bulk-target-main table {
  max-width: 100%;
}
`;

export default function SmmuBulkUploadTargets() {
  const { user } = useContext(AuthContext) || {};
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [effectiveUserId, setEffectiveUserId] = useState(null);

  const [themes, setThemes] = useState([]);
  const [plans, setPlans] = useState([]);
  const [partners, setPartners] = useState([]);
  const [districts, setDistricts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  const fileInputRef = useRef(null);

  // User Resolution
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
    setEffectiveUserId(uid);
    return uid;
  }

  // Fetch Reference Data
  useEffect(() => {
    (async () => {
      setLoading(true);
      await resolveUserId();
      await Promise.all([
        fetchThemesAndPlans(),
        fetchPartners(),
        fetchDistricts(),
      ]);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchThemesAndPlans() {
    try {
      const expert = effectiveUserId || user?.id || user?.user_id || null;
      const themesResp = await TMS_API.trainingThemes.list({
        expert,
        limit: 200,
      });
      const themeResults =
        themesResp?.data?.results ?? themesResp?.results ?? [];
      setThemes(themeResults);

      const collected = [];
      for (const th of themeResults) {
        try {
          const pResp = await TMS_API.trainingPlans.list({
            theme: th.id,
            limit: 500,
          });
          const pResults = pResp?.data?.results ?? pResp?.results ?? [];
          pResults.forEach((p) => {
            collected.push({
              id: p.id,
              training_name: p.training_name,
              type_of_training: p.type_of_training,
              theme_name: th.theme_name,
            });
          });
        } catch (e) {
          console.warn("fetchPlans for theme", th?.id, e);
        }
      }
      setPlans(collected);
    } catch (err) {
      console.error("fetchThemesAndPlans", err);
    }
  }

  async function fetchPartners() {
    try {
      const res = await TMS_API.trainingPartners.list({ limit: 500 });
      const data = res?.data ?? res;
      setPartners(data?.results || []);
    } catch (err) {
      console.error("fetchPartners", err);
    }
  }

  async function fetchDistricts() {
    try {
      const res = await LOOKUP_API.districts.list({ page_size: 500 });
      const data = res?.data ?? res;
      setDistricts(data?.results || []);
    } catch (err) {
      console.error("fetchDistricts", err);
    }
  }

  // Generate & Download Excel/CSV Format
  const handleDownloadFormat = () => {
    const headers = [
      "partner_id",
      "training_plan_id",
      "district_id",
      "district_name_en",
      "target_count",
      "financial_year",
      "notes",
    ];
    // Add one sample row for clarity
    const sampleRow = [
      "1",
      "5",
      "",
      "Lucknow",
      "10",
      "2023-24",
      "Sample Bulk Target",
    ];

    const csvContent = [headers.join(","), sampleRow.join(",")].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Bulk_Target_Format.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle File Upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    setMessage(null);

    try {
      const response = await TMS_API.bulkUploadTargets.create(formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage({
        type: "success",
        text: response?.data?.message || "Bulk upload successful!",
      });
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      const errDetails = error.response?.data?.details;
      const errText =
        error.response?.data?.error || "Failed to upload targets.";

      setMessage({
        type: "error",
        text: errText,
        details: errDetails,
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
    } finally {
      setUploading(false);
    }
  };

  // TABLE STYLES
  const styles = {
    th: {
      background: "#e4ecf5",
      padding: "10px",
      textAlign: "left",
      color: "#2b4e72",
      position: "sticky",
      top: 0,
      zIndex: 1,
      whiteSpace: "nowrap",
    },

    td: {
      padding: "8px 10px",
      borderBottom: "1px solid #f1f3f5",
      fontSize: 13,
      color: "#333",
    },

    idBadge: {
      background: "#3d6ba6",
      color: "#fff",
      padding: "2px 6px",
      borderRadius: 4,
      fontWeight: "bold",
      fontSize: 12,
      display: "inline-block",
    },
  };

  return (
    <div className="app-shell bulk-target-page">
      <style>{responsiveStyles}</style>

      <Header />

      <div className="content-area bulk-target-content">
        <LeftNav
          collapsed={navCollapsed}
          onToggle={() => setNavCollapsed((v) => !v)}
        />

        <div className="main-area bulk-target-main">
          <main className="bulk-target-main-content">
            <div className="bulk-target-container">
              {/* HEADER */}
              <div className="bulk-target-header">
                <div className="bulk-target-heading">
                  <h3>Bulk Assign Targets</h3>

                  <p>
                    Download the format, cross-reference IDs from below, and
                    upload.
                  </p>
                </div>

                <div className="bulk-target-actions">
                  <button
                    onClick={handleDownloadFormat}
                    className="bulk-download-btn"
                  >
                    ⬇ Download Format
                  </button>

                  <input
                    type="file"
                    accept=".csv, .xls, .xlsx"
                    ref={fileInputRef}
                    className="bulk-hidden-input"
                    onChange={handleFileChange}
                  />

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="bulk-upload-btn"
                  >
                    {uploading ? "Uploading..." : "⬆ Upload CSV/Excel"}
                  </button>
                </div>
              </div>

              {/* INSTRUCTIONS */}
              <div className="bulk-target-instructions">
                <h4>Important Instructions for Bulk Upload</h4>

                <ul>
                  <li>
                    Please download the provided format first and fill data only
                    in the same format.
                  </li>

                  <li>
                    Do not change, rename, remove, or reorder any column names
                    in the format file.
                  </li>

                  <li>
                    Please refer to the <strong>Training Partners</strong>
                    table below and enter the correct{" "}
                    <strong>partner_id</strong>.
                  </li>

                  <li>
                    Please refer to the <strong>Modules</strong>
                    table below and enter the correct{" "}
                    <strong>training_plan_id</strong>.
                  </li>

                  <li>
                    Target type is automatically considered as{" "}
                    <strong>MODULE</strong>. No target_type column is required.
                  </li>

                  <li>
                    Please provide either a valid <strong>district_id</strong>{" "}
                    from the table below OR the exact correct spelling of{" "}
                    <strong>district_name_en</strong>.
                  </li>

                  <li>
                    If district name spelling does not exactly match the master
                    record, the upload may fail.
                  </li>

                  <li>
                    Please enter financial year strictly in the same format such
                    as <strong>2024-25</strong>, <strong>2025-26</strong>,{" "}
                    <strong>2026-27</strong>, etc.
                  </li>

                  <li>
                    <strong>notes</strong> field is optional and may be left
                    blank.
                  </li>

                  <li>
                    Please ensure all IDs and values entered in the Excel/CSV
                    file are accurate before uploading.
                  </li>

                  <li>
                    Duplicate target assignment is not allowed for the same
                    Training Partner, Module, District, and Financial Year
                    combination.
                  </li>

                  <li>
                    If a target already exists for the same Training Partner and
                    Module in the same district, then the Financial Year must be
                    different.
                  </li>

                  <li>
                    Empty mandatory fields or invalid IDs may cause the entire
                    upload to fail.
                  </li>

                  <li>
                    Upload supports only <strong>.csv</strong>,{" "}
                    <strong>.xls</strong>, and <strong>.xlsx</strong>
                    files.
                  </li>
                </ul>
              </div>

              {/* SUCCESS / ERROR MESSAGE */}
              {message && (
                <div className={`bulk-target-message ${message.type}`}>
                  <strong>{message.text}</strong>

                  {message.details && Array.isArray(message.details) && (
                    <ul>
                      {message.details.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* REFERENCE TABLES */}
              {loading ? (
                <div className="bulk-target-loading">
                  Loading reference data...
                </div>
              ) : (
                <div className="bulk-target-grid">
                  {/* TRAINING PARTNERS */}
                  <div className="bulk-target-card">
                    <h5>1. Training Partners</h5>

                    <div className="bulk-target-table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>Partner Name</th>
                          </tr>
                        </thead>

                        <tbody>
                          {partners.map((p) => (
                            <tr key={p.id}>
                              <td style={styles.td}>
                                <span style={styles.idBadge}>{p.id}</span>
                              </td>

                              <td style={styles.td}>{p.name}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* MODULES */}
                  <div className="bulk-target-card">
                    <h5>2. Modules (Your Themes)</h5>

                    <div className="bulk-target-table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>Training Name</th>
                          </tr>
                        </thead>

                        <tbody>
                          {plans.length > 0 ? (
                            plans.map((p) => (
                              <tr key={p.id}>
                                <td style={styles.td}>
                                  <span style={styles.idBadge}>{p.id}</span>
                                </td>

                                <td style={styles.td}>
                                  <div>{p.training_name}</div>

                                  <div className="bulk-theme-name">
                                    {p.theme_name}
                                  </div>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan="2"
                                style={{
                                  ...styles.td,
                                  textAlign: "center",
                                }}
                              >
                                No modules found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* DISTRICTS */}
                  <div className="bulk-target-card">
                    <h5>3. Districts</h5>

                    <div className="bulk-target-table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>District Name</th>
                          </tr>
                        </thead>

                        <tbody>
                          {districts.map((d) => (
                            <tr key={d.district_id || d.id}>
                              <td style={styles.td}>
                                <span style={styles.idBadge}>
                                  {d.district_id || d.id}
                                </span>
                              </td>

                              <td style={styles.td}>
                                {d.district_name_en || d.name}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </main>

          <Footer />
        </div>
      </div>
    </div>
  );
}

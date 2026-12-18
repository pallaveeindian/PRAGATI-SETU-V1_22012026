//src\pages\TMS\DMMU\dmmu_batch_review.jsx
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../layout/header";
import Footer from "../layout/footer";
import LeftNav from "../layout/tms_LeftNav";
import { AuthContext } from "../../../contexts/AuthContext";
import LateralEntryAcknowledgementModal from "./LateralEntryAcknowledgementModal";
import api, { TMS_API } from "../../../api/axios";

/* ---------------- simple modal ---------------- */
function Modal({ open, title, onClose, children, width = 600 }) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2000,
        backdropFilter: "blur(3px)",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: `min(${width}px, 96%)`,
          maxHeight: "90vh",
          overflow: "auto",
          background: "#fff",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "18px", color: "#0f172a" }}>
            {title}
          </h3>

          <button
            style={{
              marginLeft: "auto",
              background: "none",
              border: "none",
              fontSize: "24px",
              cursor: "pointer",
              color: "#94a3b8",
            }}
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}

/* ---------------- helpers ---------------- */
function fmtDate(iso) {
  if (!iso) return "-";

  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

/* ---------------- main component ---------------- */
export default function DmmuBatchReview() {
  const { id: batchId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext) || {};

  const [navCollapsed, setNavCollapsed] = useState(false);

  // Batch State
  const [batch, setBatch] = useState(null);
  const [loadingBatch, setLoadingBatch] = useState(false);

  // Lateral Entry Acknowledgement State
  const [lateralBatchDetail, setLateralBatchDetail] = useState(null);
  const [lateralModalOpen, setLateralModalOpen] = useState(false);

  // Master Trainer State
  const [mtList, setMtList] = useState([]);
  const [mtTotal, setMtTotal] = useState(0);
  const [mtPage, setMtPage] = useState(1);
  const [mtPageSize] = useState(10);
  const [mtLoading, setMtLoading] = useState(false);
  const [mtSearch, setMtSearch] = useState("");
  const [mtSelections, setMtSelections] = useState([]);
  const [mtCheckingId, setMtCheckingId] = useState(null);

  const [mtThemeFilter, setMtThemeFilter] = useState("");
  const [mtDesignationFilter, setMtDesignationFilter] = useState("");
  const [availableThemes, setAvailableThemes] = useState([]);

  // Actions State
  const [isSaving, setIsSaving] = useState(false);
  const [revertModalOpen, setRevertModalOpen] = useState(false);
  const [revertReason, setRevertReason] = useState("");

  /* ---------------- fetch training themes ---------------- */
  useEffect(() => {
    const fetchThemes = async () => {
      try {
        const response = await TMS_API.trainingThemes.list({
          page_size: 100,
        });

        setAvailableThemes(response?.data?.results || []);
      } catch (err) {
        console.error("Failed to fetch themes:", err);
      }
    };

    fetchThemes();
  }, []);

  /* ---------------- fetch batch and lateral entry details ---------------- */
  useEffect(() => {
    if (!batchId) return;

    const loadBatch = async () => {
      setLoadingBatch(true);
      setBatch(null);
      setLateralBatchDetail(null);
      setLateralModalOpen(false);

      try {
        // 1. Fetch comprehensive batch details
        const response = await TMS_API.batchDetailV2(batchId);
        const data = response?.data || null;

        setBatch(data);
        setLateralBatchDetail(data);

        console.log("Comprehensive Batch Details:", data);

        // 2. Check whether lateral-entry acknowledgement already exists
        let acknowledgementAlreadyExists = false;

        if (data?.includes_lateral_entries === true) {
          try {
            const historyResponse = await api.get("/tms/list-batch-history/", {
              params: {
                batch_id: batchId,
              },
            });

            const historyData = historyResponse?.data;

            // Supports both paginated and non-paginated API responses
            const historyRecords = Array.isArray(historyData)
              ? historyData
              : Array.isArray(historyData?.results)
                ? historyData.results
                : [];

            console.log("Batch History Response:", historyData);

            // Check whether acknowledgement has already been recorded
            acknowledgementAlreadyExists = historyRecords.some((history) =>
              String(history?.remarks || "").includes(
                "Acknowledge and approved by",
              ),
            );
          } catch (historyError) {
            console.error("Failed to fetch batch history:", historyError);

            // Do not silently skip acknowledgement verification
            throw historyError;
          }
        }

        // 3. Show modal only when lateral entries exist
        //    AND acknowledgement has not already been recorded
        const shouldShowLateralModal =
          data?.includes_lateral_entries === true &&
          !acknowledgementAlreadyExists;

        setLateralModalOpen(shouldShowLateralModal);

        console.log("Lateral Entry Acknowledgement Check:", {
          batchId,
          includes_lateral_entries: data?.includes_lateral_entries,
          acknowledgementAlreadyExists,
          shouldShowLateralModal,
        });
      } catch (err) {
        console.error("Failed to load batch details:", err);
        alert("Failed to load batch details.");
      } finally {
        setLoadingBatch(false);
      }
    };

    loadBatch();
  }, [batchId]);

  /* ---------------- fetch master trainers ---------------- */
  useEffect(() => {
    const fetchMTs = async () => {
      setMtLoading(true);

      try {
        const params = {
          page: mtPage,
          page_size: mtPageSize,
        };

        if (mtSearch.trim()) {
          params.search = mtSearch.trim();
        }

        if (mtThemeFilter) {
          params.theme = mtThemeFilter;
        }

        if (mtDesignationFilter) {
          params.designation = mtDesignationFilter;
        }

        const response = await TMS_API.masterTrainers.list(params);

        setMtList(response?.data?.results || []);
        setMtTotal(response?.data?.count || 0);
      } catch (err) {
        console.error("Failed to fetch master trainers:", err);
      } finally {
        setMtLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      fetchMTs();
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [mtPage, mtPageSize, mtSearch, mtThemeFilter, mtDesignationFilter]);

  useEffect(() => {
    setMtPage(1);
  }, [mtSearch, mtThemeFilter, mtDesignationFilter]);

  const filteredMtList = mtList;

  const mtTotalPages = Math.max(1, Math.ceil(mtTotal / mtPageSize));

  /* ---------------- mt selection & availability check ---------------- */
  const handleToggleMasterTrainer = async (trainer) => {
    const exists = mtSelections.some((t) => t.id === trainer.id);

    if (exists) {
      setMtSelections((prev) => prev.filter((t) => t.id !== trainer.id));
      return;
    }

    // Check Availability
    setMtCheckingId(trainer.id);

    try {
      const queryParams = new URLSearchParams();

      if (batch?.start_date) {
        queryParams.append("start_date", batch.start_date);
      }

      if (batch?.end_date) {
        queryParams.append("end_date", batch.end_date);
      }

      const queryString = queryParams.toString()
        ? `?${queryParams.toString()}`
        : "";

      const response = await api.get(
        `/tms/mt/${trainer.id}/availability/${queryString}`,
      );

      const {
        is_available,
        busy_reason,
        busy_type,
        training_request_id,
        district_name_en,
        block_name_en,
      } = response.data;

      console.log("Availability Response:", response.data);

      if (!is_available) {
        let alertMessage = `Master Trainer ${trainer.full_name} is UNAVAILABLE:\n\n${busy_reason}`;

        if (busy_type === "TRAINING_REQUEST") {
          alertMessage += `\n\nTraining Request Details:`;
          alertMessage += `\n• ID: ${training_request_id || "N/A"}`;
          alertMessage += `\n• District: ${district_name_en || "N/A"}`;
          alertMessage += `\n• Block: ${block_name_en || "N/A"}`;
        }

        alert(alertMessage);
        return;
      }

      setMtSelections((prev) => [...prev, trainer]);
    } catch (err) {
      console.error("Trainer availability check failed:", err);
      alert("Unable to verify trainer availability. Please try again.");
    } finally {
      setMtCheckingId(null);
    }
  };

  /* ---------------- approve flow ---------------- */
  const handleApprove = async () => {
    if (loadingBatch) {
      alert("Please wait while batch details are loading.");
      return;
    }

    if (!batch) {
      alert("Batch details are not available. Please reload the page.");
      return;
    }

    if (batch.includes_lateral_entries === true && lateralModalOpen) {
      alert("Please acknowledge the lateral entry participants first.");
      return;
    }

    if (batch.includes_lateral_entries === true && !lateralBatchDetail) {
      alert("Lateral entry details are not available. Please reload the page.");
      return;
    }

    if (mtSelections.length === 0) {
      alert(
        "You must assign at least one Master Trainer to this batch before approving.",
      );
      return;
    }

    setIsSaving(true);

    try {
      // 1. Create mapping records for all selected MTs
      for (const mt of mtSelections) {
        await TMS_API.batchMasterTrainers.create({
          batch: batchId,
          master_trainer: mt.id,
          participated: false,
          status: "UNAVAILABLE",
          remarks: "Assigned during DMMU Review",
        });
      }

      // 2. Update Batch status to SCHEDULED
      await api.patch(`/tms/batch/${batchId}/approve-reject/`, {
        status: "SCHEDULED",
      });

      alert("Batch Approved and Scheduled successfully!");
      navigate("/tms/batches-list/");
    } catch (err) {
      console.error("Approve failed:", err);
      alert("Failed to approve batch. Please check console.");
    } finally {
      setIsSaving(false);
    }
  };

  /* ---------------- reject flow ---------------- */
  const handleConfirmRevert = async () => {
    if (!revertReason.trim()) {
      alert("Please provide a rejection reason.");
      return;
    }

    setIsSaving(true);

    try {
      await api.patch(`/tms/batch/${batchId}/approve-reject/`, {
        status: "REJECTED",
        rejection_reason: revertReason.trim(),
      });

      alert("Batch has been REJECTED and returned to the creator.");

      setRevertModalOpen(false);
      navigate("/tms/batches-list/");
    } catch (err) {
      console.error("Reject failed:", err);
      alert("Failed to reject batch.");
    } finally {
      setIsSaving(false);
    }
  };

  const paxCount =
    (batch?.beneficiary?.length || 0) +
    (batch?.trainer?.length || 0) +
    (batch?.staff?.length || 0);

  const handleViewBatch = async (selectedBatchId) => {
    try {
      const response = await TMS_API.batchDetailV2(selectedBatchId);

      navigate(`/tms/batch-detail/${selectedBatchId}`, {
        state: { batchData: response.data },
      });
    } catch (err) {
      alert(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Unable to fetch batch details.",
      );
    }
  };

  return (
    <div className="app-shell">
      <Header />

      <div className="content-area">
        <LeftNav
          collapsed={navCollapsed}
          onToggle={() => setNavCollapsed((v) => !v)}
        />

        <div className="main-wrapper">
          <main
            className="dmmu-batch-review-page"
            style={{
              padding: "24px",
              minHeight: "100vh",
              backgroundColor: "#f1f5f9",
            }}
          >
            {/* Top Navigation Row */}
            <div
              className="batch-review-topbar"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    color: "#0f172a",
                    fontSize: "22px",
                  }}
                >
                  Batch Review & Scheduling
                </h2>

                <span
                  style={{
                    color: "#64748b",
                    fontSize: "14px",
                  }}
                >
                  Verify batch details and strictly assign Master Trainers
                  before approval.
                </span>
              </div>

              <button className="btn btn-outline" onClick={() => navigate(-1)}>
                &larr; Back to List
              </button>
            </div>

            <div className="batch-review-panels">
              {/* LEFT PANEL: BATCH DETAILS */}
              <div
                className="batch-summary-panel"
                style={{
                  flex: "0 0 35%",
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "16px 20px",
                    borderBottom: "1px solid #e2e8f0",
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "16px",
                      color: "#1e293b",
                    }}
                  >
                    Batch Summary
                  </h3>

                  <button
                    className="btn-sm primary"
                    onClick={() => handleViewBatch(batchId)}
                  >
                    <strong>View Complete Batch Details</strong>
                  </button>
                </div>

                <div className="batch-summary-content">
                  {loadingBatch ? (
                    <div
                      style={{
                        textAlign: "center",
                        color: "#64748b",
                        padding: "40px",
                      }}
                    >
                      Loading details...
                    </div>
                  ) : !batch ? (
                    <div
                      style={{
                        textAlign: "center",
                        color: "#ef4444",
                        padding: "40px",
                      }}
                    >
                      Failed to load batch data.
                    </div>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "16px",
                      }}
                    >
                      <div className="detail-row">
                        <label>Batch Code</label>
                        <div
                          style={{
                            fontWeight: "700",
                            color: "#2563eb",
                            fontSize: "16px",
                          }}
                        >
                          {batch.code}
                        </div>
                      </div>

                      <div className="detail-row">
                        <label>Current Status</label>
                        <div>
                          <span
                            style={{
                              background: "#fef3c7",
                              color: "#b45309",
                              padding: "4px 10px",
                              borderRadius: "20px",
                              fontWeight: "600",
                              fontSize: "12px",
                            }}
                          >
                            {batch.status}
                          </span>
                        </div>
                      </div>

                      <div className="detail-row">
                        <label>Training Plan</label>
                        <div>{batch.training_plan?.training_name || "N/A"}</div>
                      </div>

                      <div className="detail-row">
                        <label>Type of Training</label>
                        <div>
                          {batch.training_plan?.type_of_training || "N/A"}
                        </div>
                      </div>

                      <div className="detail-row">
                        <label>Theme</label>
                        <div>
                          {batch.training_plan?.theme?.theme_name || "N/A"}
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "16px",
                        }}
                      >
                        <div className="detail-row">
                          <label>Start Date</label>
                          <div>{fmtDate(batch.start_date)}</div>
                        </div>

                        <div className="detail-row">
                          <label>End Date</label>
                          <div>{fmtDate(batch.end_date)}</div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "16px",
                        }}
                      >
                        <div className="detail-row">
                          <label>Participant Type</label>
                          <div>{batch.participant_type}</div>
                        </div>

                        <div className="detail-row">
                          <label>BATCH Type</label>
                          <div>{batch.batch_type} BATCH</div>
                        </div>
                      </div>

                      <div className="detail-row">
                        <label>Total Participants Added</label>
                        <div
                          style={{
                            fontSize: "18px",
                            fontWeight: "700",
                            color: "#0f172a",
                          }}
                        >
                          {paxCount}{" "}
                          <span
                            style={{
                              fontSize: "13px",
                              fontWeight: "400",
                              color: "#64748b",
                            }}
                          >
                            Trainees
                          </span>
                        </div>
                      </div>

                      <hr
                        style={{
                          border: "none",
                          borderTop: "1px dashed #cbd5e1",
                          margin: "8px 0",
                        }}
                      />

                      <div className="detail-row">
                        <label>Training Partner</label>
                        <div>{batch.partner?.name || "N/A"}</div>
                      </div>

                      <div className="detail-row">
                        <label>Centre / Venue</label>
                        <div>
                          <strong>{batch.centre?.venue_name || "N/A"}</strong>

                          <br />

                          <span
                            style={{
                              fontSize: "13px",
                              color: "#64748b",
                            }}
                          >
                            {batch.centre?.venue_address ||
                              "No address provided"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT PANEL: MASTER TRAINER LIST & ACTIONS */}
              <div
                className="master-trainer-panel"
                style={{
                  flex: 1,
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                <div className="mt-panel-header">
                  <div>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: "16px",
                        color: "#1e293b",
                      }}
                    >
                      Assign Master Trainers
                    </h3>

                    <span
                      style={{
                        fontSize: "13px",
                        color: "#64748b",
                      }}
                    >
                      {mtSelections.length} Trainer(s) Selected
                    </span>
                  </div>

                  <div className="mt-filter-controls">
                    <select
                      className="input"
                      value={mtThemeFilter}
                      onChange={(e) => setMtThemeFilter(e.target.value)}
                      style={{ minWidth: "140px" }}
                    >
                      <option value="">All Themes</option>

                      {availableThemes.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.theme_name}
                        </option>
                      ))}
                    </select>

                    <select
                      className="input"
                      value={mtDesignationFilter}
                      onChange={(e) => setMtDesignationFilter(e.target.value)}
                      style={{ minWidth: "120px" }}
                    >
                      <option value="">All Designations</option>
                      <option value="BRP">BRP</option>
                      <option value="DRP">DRP</option>
                      <option value="SRP">SRP</option>
                      <option value="TSA">TSA</option>
                    </select>

                    <input
                      type="text"
                      className="input"
                      placeholder="Search name or mobile..."
                      value={mtSearch}
                      onChange={(e) => setMtSearch(e.target.value)}
                      style={{ minWidth: "200px" }}
                    />
                  </div>
                </div>

                {/* MT Table Area */}
                <div className="mt-table-area">
                  <table
                    className="table mt-responsive-table"
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                    }}
                  >
                    <thead
                      style={{
                        position: "sticky",
                        top: 0,
                        background: "#f8fafc",
                        zIndex: 10,
                      }}
                    >
                      <tr>
                        <th style={{ width: "50px", textAlign: "center" }}>
                          #
                        </th>
                        <th>S.No.</th>
                        <th>Master Trainer Name</th>
                        <th>Mobile</th>
                        <th>Designation</th>
                        <th>District</th>
                        <th>Block</th>
                      </tr>
                    </thead>

                    <tbody>
                      {mtLoading ? (
                        <tr>
                          <td
                            colSpan="7"
                            style={{
                              textAlign: "center",
                              padding: "40px",
                              color: "#64748b",
                            }}
                          >
                            Fetching trainers...
                          </td>
                        </tr>
                      ) : filteredMtList.length === 0 ? (
                        <tr>
                          <td
                            colSpan="7"
                            style={{
                              textAlign: "center",
                              padding: "40px",
                              color: "#64748b",
                            }}
                          >
                            No Master Trainers found.
                          </td>
                        </tr>
                      ) : (
                        filteredMtList.map((mt, index) => {
                          const isSelected = mtSelections.some(
                            (t) => t.id === mt.id,
                          );

                          const isChecking = mtCheckingId === mt.id;

                          return (
                            <tr
                              key={mt.id}
                              style={{
                                background: isSelected
                                  ? "#eff6ff"
                                  : "transparent",
                              }}
                            >
                              <td
                                data-label="Select"
                                className="mt-select-cell"
                              >
                                {isChecking ? (
                                  <span
                                    style={{
                                      fontSize: "12px",
                                      color: "#2563eb",
                                    }}
                                  >
                                    ...
                                  </span>
                                ) : (
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() =>
                                      handleToggleMasterTrainer(mt)
                                    }
                                    style={{
                                      cursor: "pointer",
                                      width: "16px",
                                      height: "16px",
                                    }}
                                  />
                                )}
                              </td>

                              <td data-label="S.No.">
                                {(mtPage - 1) * mtPageSize + index + 1}
                              </td>

                              <td
                                data-label="Master Trainer Name"
                                className="mt-name-cell"
                              >
                                {mt.full_name || "-"}
                              </td>

                              <td data-label="Mobile">{mt.mobile_no || "-"}</td>

                              <td data-label="Designation">
                                <span
                                  style={{
                                    background: "#f1f5f9",
                                    padding: "2px 8px",
                                    borderRadius: "4px",
                                    fontSize: "12px",
                                    border: "1px solid #cbd5e1",
                                  }}
                                >
                                  {mt.designation || "N/A"}-
                                  {mt.theme_name || "N/A"}
                                </span>
                              </td>

                              <td data-label="District">
                                {mt.district_name_en || "-"}
                              </td>
                              <td data-label="Block">
                                {mt.block_name_en || "-"}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="mt-pagination">
                  <span
                    style={{
                      fontSize: "13px",
                      color: "#64748b",
                    }}
                  >
                    Showing page {mtPage} of {mtTotalPages}
                  </span>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      className="btn btn-outline"
                      disabled={mtPage <= 1 || mtLoading}
                      onClick={() => setMtPage((p) => p - 1)}
                    >
                      Prev
                    </button>

                    <button
                      className="btn btn-outline"
                      disabled={mtPage >= mtTotalPages || mtLoading}
                      onClick={() => setMtPage((p) => p + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>

                {/* Final Execution Actions */}
                <div className="batch-review-actions">
                  <div
                    style={{
                      fontSize: "14px",
                      color: mtSelections.length > 0 ? "#16a34a" : "#ef4444",
                      fontWeight: "600",
                    }}
                  >
                    {mtSelections.length > 0
                      ? "✓ Master Trainers Verified & Attached"
                      : "⚠ Master Trainer assignment is required"}
                  </div>

                  <div className="batch-review-action-buttons">
                    <button
                      className="btn btn-danger"
                      onClick={() => setRevertModalOpen(true)}
                      disabled={isSaving}
                    >
                      {isSaving ? "Processing..." : "Reject Batch"}
                    </button>

                    <button
                      className="btn btn-primary"
                      onClick={handleApprove}
                      disabled={
                        isSaving ||
                        loadingBatch ||
                        mtSelections.length === 0 ||
                        lateralModalOpen
                      }
                      style={{
                        opacity:
                          mtSelections.length === 0 || lateralModalOpen
                            ? 0.6
                            : 1,
                      }}
                    >
                      {isSaving ? "Processing..." : "Approve & Schedule"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </main>

          <Footer />
        </div>
      </div>

      {/* LATERAL ENTRY ACKNOWLEDGEMENT MODAL */}
      <LateralEntryAcknowledgementModal
        open={lateralModalOpen}
        batchId={batchId}
        batchDetail={lateralBatchDetail}
        batchStatus={lateralBatchDetail?.status}
        createdBy={user?.id}
        onAcknowledged={() => setLateralModalOpen(false)}
      />

      {/* REVERT / REJECTION MODAL */}
      <Modal
        open={revertModalOpen}
        onClose={() => {
          if (!isSaving) setRevertModalOpen(false);
        }}
        title="Reject Batch Application"
      >
        <div className="batch-review-actions">
          Please provide a reason for rejecting this batch. This will mark the
          batch as <strong>REJECTED</strong> and notify the Training Partner.
        </div>

        <textarea
          className="input"
          rows={5}
          placeholder="Detailed rejection reason..."
          value={revertReason}
          onChange={(e) => setRevertReason(e.target.value)}
          disabled={isSaving}
          style={{
            width: "100%",
            marginBottom: "20px",
            resize: "none",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
          }}
        >
          <button
            className="btn btn-outline"
            onClick={() => setRevertModalOpen(false)}
            disabled={isSaving}
          >
            Cancel
          </button>

          <button
            className="btn btn-danger"
            onClick={handleConfirmRevert}
            disabled={isSaving}
          >
            {isSaving ? "Rejecting..." : "Confirm Rejection"}
          </button>
        </div>
      </Modal>

      <style>{`
        /* LAYOUT & UTILS */
        .content-area {
          display: flex;
          flex: 1;
          width: 100%;
        }

        .content-area > *:first-child {
          flex-shrink: 0;
        }

        .main-wrapper {
          flex: 1;
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          background-color: #f8fafc;
        }

        .input {
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          background: #f8fafc;
          font-size: 14px;
          color: #0f172a;
          transition: all 0.2s;
        }

        .input:focus {
          outline: none;
          border-color: #3b82f6;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        /* BATCH DETAIL CARD ROWS */
        .detail-row {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .detail-row label {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .detail-row div {
          font-size: 14px;
          color: #1e293b;
          font-weight: 500;
        }

        /* BUTTONS */
        .btn {
          padding: 10px 20px;
          border-radius: 8px;
          cursor: pointer;
          border: none;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.2s;
        }

        .btn-primary {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          color: #fff;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.3);
        }

        .btn-primary:disabled {
          background: #94a3b8;
          cursor: not-allowed;
          box-shadow: none;
        }

        .btn-danger {
          background: #ef4444;
          color: #fff;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
        }

        .btn-danger:hover:not(:disabled) {
          background: #dc2626;
          transform: translateY(-1px);
        }

        .btn-danger:disabled {
          background: #fca5a5;
          cursor: not-allowed;
        }

        .btn-outline {
          background: #ffffff;
          color: #475569;
          border: 1px solid #cbd5e1;
        }

        .btn-outline:hover:not(:disabled) {
          background: #f1f5f9;
          color: #0f172a;
        }

        /* TABLE */
        .table th {
          padding: 14px 16px;
          text-align: left;
          font-size: 13px;
          color: #475569;
          border-bottom: 2px solid #e2e8f0;
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .table td {
          padding: 14px 16px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 14px;
          color: #334155;
        }

        .table tbody tr {
          transition: background 0.2s;
        }

        .table tbody tr:hover {
          background: #f8fafc;
        }

/* =========================================
   BASE LAYOUT
========================================= */

.dmmu-batch-review-page {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.batch-review-panels {
  display: flex;
  align-items: stretch;
  gap: 24px;
  width: 100%;
  min-width: 0;
  height: calc(100vh - 180px);
}

.batch-summary-panel {
  flex: 0 0 35%;
  min-width: 0;
  min-height: 0;
}

.master-trainer-panel {
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
}

.batch-summary-content {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}

.mt-panel-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.mt-filter-controls {
  display: flex;
  gap: 10px;
  min-width: 0;
}

.mt-filter-controls .input {
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}

.mt-table-area {
  flex: 1;
  min-height: 0;
  overflow: auto;
  position: relative;
}

.mt-pagination {
  padding: 12px 20px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  background: #f8fafc;
}

.batch-review-actions {
  padding: 20px;
  border-top: 1px solid #cbd5e1;
  background: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
}

.batch-review-action-buttons {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}

/* =========================================
   LARGE DESKTOP - 1400px+
========================================= */

@media (min-width: 1400px) {
  .dmmu-batch-review-page {
    padding: 28px !important;
  }

  .batch-review-panels {
    gap: 28px;
    height: calc(100vh - 190px);
  }

  .batch-summary-panel {
    flex-basis: 32%;
  }

  .mt-filter-controls {
    flex-wrap: nowrap;
  }
}

/* =========================================
   LAPTOP - 1200px
========================================= */

@media (max-width: 1200px) {
  .dmmu-batch-review-page {
    padding: 18px !important;
  }

  .batch-review-panels {
    gap: 16px;
    height: calc(100vh - 160px);
  }

  .batch-summary-panel {
    flex-basis: 32%;
  }

  .mt-panel-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .mt-filter-controls {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
  }

  .mt-filter-controls .input {
    width: 100%;
  }

  .table th,
  .table td {
    padding: 10px 8px;
    font-size: 12px;
  }

  .batch-review-actions {
    padding: 14px;
  }

  .batch-review-action-buttons .btn {
    padding: 9px 12px;
    font-size: 12px;
  }
}

/* =========================================
   TABLET / SMALL LAPTOP - 1024px
========================================= */

@media (max-width: 1024px) {
  .dmmu-batch-review-page {
    padding: 14px !important;
  }

  .batch-review-panels {
    gap: 14px;
    height: auto;
    align-items: stretch;
  }

  .batch-summary-panel {
    flex-basis: 34%;
  }

  .master-trainer-panel {
    flex: 1 1 0;
  }

  .mt-panel-header {
    padding: 14px;
  }

  .mt-filter-controls {
    grid-template-columns: 1fr;
  }

  .batch-review-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .batch-review-action-buttons {
    width: 100%;
  }

  .batch-review-action-buttons .btn {
    flex: 1;
  }
}

/* =========================================
   TABLET - 900px
   STACK PANELS + TRAINER CARDS
========================================= */

@media (max-width: 900px) {
  .dmmu-batch-review-page {
    padding: 14px !important;
  }

  .batch-review-topbar {
    flex-direction: column;
    align-items: stretch !important;
    gap: 14px;
  }

  .batch-review-topbar > button {
    width: 100%;
  }

  .batch-review-panels {
    display: flex;
    flex-direction: column;
    height: auto;
    gap: 18px;
  }

  .batch-summary-panel,
  .master-trainer-panel {
    flex: none;
    width: 100%;
    min-width: 0;
    height: auto;
  }

  .batch-summary-content {
    overflow: visible;
    padding: 16px;
  }

  .mt-panel-header {
    flex-direction: column;
    align-items: stretch;
  }

  .mt-filter-controls {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
  }

  .mt-filter-controls .input {
    width: 100%;
    min-width: 0 !important;
  }

  .mt-table-area {
    overflow: visible;
    padding: 8px;
  }

  /* Convert each trainer row into a card */
  .mt-responsive-table,
  .mt-table-area .table {
    display: block;
    width: 100%;
    border-collapse: separate;
  }

  .mt-table-area thead {
    display: none;
  }

  .mt-table-area tbody {
    display: block;
    width: 100%;
  }

  .mt-table-area tbody tr {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    position: relative;
    width: 100%;
    margin: 0 0 14px;
    padding: 18px;
    box-sizing: border-box;
    background: #fff !important;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
  }

  .mt-table-area tbody td {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;
    padding: 0 !important;
    border: none !important;
    font-size: 13px;
    overflow-wrap: anywhere;
  }

  .mt-table-area tbody td::before {
    content: attr(data-label);
    display: block;
    margin-bottom: 4px;
    color: #64748b;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  .mt-table-area tbody td.mt-select-cell {
    position: absolute;
    top: 16px;
    right: 16px;
    display: block;
  }

  .mt-table-area tbody td.mt-select-cell::before {
    content: none;
  }

  .mt-table-area tbody td.mt-select-cell input {
    width: 19px !important;
    height: 19px !important;
    accent-color: #2563eb;
  }

  .mt-table-area tbody td.mt-name-cell {
    grid-column: 1 / -1;
    padding: 0 35px 12px 0 !important;
    border-bottom: 1px solid #e2e8f0 !important;
    color: #0f172a;
    font-size: 16px;
    font-weight: 700;
  }

  .mt-table-area tbody td.mt-name-cell::before {
    content: "MASTER TRAINER NAME";
  }

  .mt-table-area tbody td[colspan] {
    display: block;
    grid-column: 1 / -1;
    padding: 20px !important;
    text-align: center;
  }

  .mt-table-area tbody td[colspan]::before {
    content: none;
  }

  .mt-pagination {
    flex-wrap: wrap;
    padding: 14px;
  }

  .batch-review-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .batch-review-action-buttons {
    width: 100%;
  }

  .batch-review-action-buttons .btn {
    flex: 1;
  }
}

/* =========================================
   MOBILE - 600px
========================================= */

@media (max-width: 600px) {
  .dmmu-batch-review-page {
    padding: 10px !important;
  }

  .batch-review-topbar h2 {
    font-size: 19px !important;
    line-height: 1.4;
  }

  .batch-review-topbar span {
    font-size: 12px !important;
    line-height: 1.5;
  }

  .batch-summary-panel > div:first-child {
    padding: 14px !important;
    gap: 10px;
    flex-wrap: wrap;
  }

  .batch-summary-panel > div:first-child button {
    width: 100%;
    white-space: normal;
  }

  .batch-summary-content {
    padding: 14px;
  }

  .batch-summary-content > div > div[style*="grid-template-columns"] {
    grid-template-columns: 1fr 1fr !important;
    gap: 12px !important;
  }

  .detail-row label {
    font-size: 10px;
  }

  .detail-row div {
    font-size: 13px;
    overflow-wrap: anywhere;
  }

  .mt-panel-header {
    padding: 14px;
  }

  .mt-filter-controls {
    grid-template-columns: 1fr;
    gap: 9px;
  }

  .mt-filter-controls .input {
    min-height: 42px;
    font-size: 13px;
  }

  .mt-table-area {
    padding: 6px;
  }

  .mt-table-area tbody tr {
    padding: 15px;
    gap: 12px;
    margin-bottom: 12px;
  }

  .mt-table-area tbody td {
    font-size: 12px;
  }

  .mt-table-area tbody td.mt-name-cell {
    font-size: 15px;
  }

  .mt-pagination {
    flex-direction: column;
    align-items: stretch;
    padding: 12px;
  }

  .mt-pagination > div {
    display: flex;
    width: 100%;
  }

  .mt-pagination button {
    flex: 1;
  }

  .batch-review-actions {
    padding: 14px;
  }

  .batch-review-actions > div:first-child {
    font-size: 13px !important;
    line-height: 1.5;
  }

  .batch-review-action-buttons {
    flex-direction: column;
    gap: 10px;
  }

  .batch-review-action-buttons .btn {
    width: 100%;
    min-height: 44px;
  }
}

/* =========================================
   SMALL MOBILE - 400px
========================================= */

@media (max-width: 400px) {
  .dmmu-batch-review-page {
    padding: 8px !important;
  }

  .batch-review-panels {
    gap: 12px;
  }

  .batch-review-topbar h2 {
    font-size: 17px !important;
  }

  .batch-summary-panel > div:first-child {
    padding: 12px !important;
  }

  .batch-summary-content {
    padding: 12px;
  }

  .batch-summary-content > div > div[style*="grid-template-columns"] {
    grid-template-columns: 1fr !important;
  }

  .mt-panel-header {
    padding: 12px;
  }

  .mt-table-area tbody tr {
    grid-template-columns: 1fr 1fr;
    padding: 13px;
    gap: 12px 10px;
  }

  .mt-table-area tbody td.mt-name-cell {
    font-size: 14px;
  }

  .mt-table-area tbody td::before {
    font-size: 9px;
  }

  .mt-pagination {
    font-size: 12px;
  }

  .batch-review-actions {
    padding: 12px;
  }

  .batch-review-action-buttons .btn {
    font-size: 13px;
    padding: 11px 10px;
  }
}

      `}</style>
    </div>
  );
}

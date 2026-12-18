// src/pages/TMS/BatchCreator/SeqPlanCheck.jsx
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { TMS_API } from "../../../api/axios";

/**
 * Performs an immediate sequential plan eligibility check for a single participant row.
 * Returns: { status: "eligible" | "ineligible" | "error", data?, error? }
 */
export async function checkParticipantSeqEligibility({
  row,
  participantType,
  trainingPlanId,
}) {
  if (!trainingPlanId) {
    return {
      status: "error",
      error: "Training Plan is not selected.",
    };
  }

  const pType = String(participantType || "BENEFICIARY").toUpperCase();
  const params = {
    training_plan_id: Number(trainingPlanId),
    participant_type: pType,
  };

  if (pType === "TRAINER") {
    const mobile = String(
      row?.mobile_no || row?.mobile_number || row?.mobile || "",
    ).trim();
    if (!mobile) {
      return {
        status: "error",
        error: "Trainer mobile number missing for eligibility check.",
      };
    }
    params.mobile_no = mobile;
  } else if (pType === "STAFF") {
    const empId = String(row?.employee_id || "").trim();
    if (!empId) {
      return {
        status: "error",
        error: "Staff employee ID missing for eligibility check.",
      };
    }
    params.employee_id = empId;
  } else {
    const memberCode = String(
      row?.lokos_member_code || row?.member_code || "",
    ).trim();
    const shgCode = String(row?.lokos_shg_code || row?.shg_code || "").trim();
    if (!memberCode || !shgCode) {
      return {
        status: "error",
        error: "LokOS Member Code or SHG Code missing for eligibility check.",
      };
    }
    params.lokos_member_code = memberCode;
    params.lokos_shg_code = shgCode;
  }

  try {
    const response = await TMS_API.seqPlanCheck(params);
    const data = response?.data || {};

    return {
      status: data.eligible === true ? "eligible" : "ineligible",
      data,
    };
  } catch (err) {
    const msg =
      err?.response?.data?.error ||
      err?.response?.data?.detail ||
      err?.response?.data?.non_field_errors?.[0] ||
      "Eligibility check failed. Click to retry.";
    return {
      status: "error",
      error: msg,
    };
  }
}

export default function SeqPlanCheck({
  checkState,
  participantName = "",
  onRecheck,
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  if (!checkState) return null;

  const { status, data, error } = checkState;

  // 1. Loading Badge
  if (status === "loading") {
    return (
      <div style={{ marginBottom: "6px" }}>
        <span style={styles.loadingBadge}>
          <span style={styles.miniSpinner} />
          Checking Eligibility...
        </span>
      </div>
    );
  }

  // 2. Error / Retry Badge
  if (status === "error") {
    return (
      <div style={{ marginBottom: "6px" }}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (typeof onRecheck === "function") onRecheck();
          }}
          title={error || "Click to retry eligibility check"}
          style={styles.errorBadge}
        >
          ⚠ Check Failed (Retry)
        </button>
      </div>
    );
  }

  const isEligible = status === "eligible";
  const isLateral = Boolean(data?.is_lateral);
  const isSequential = Boolean(data?.is_sequential);
  const blockingStep = data?.blocking_step || null;
  const previousSteps = Array.isArray(data?.previous_steps_checked)
    ? data.previous_steps_checked
    : [];

  const blockingTRs = blockingStep?.training_requests || [];
  const blockingBatches = [
    ...(blockingStep?.batches || []),
    ...(blockingStep?.failed_batches || []),
  ];

  const badgeLabel = isEligible
    ? isLateral
      ? "✓ Eligible (Lateral)"
      : "✓ Eligible"
    : "✕ Not Eligible";

  return (
    <>
      <div style={{ marginBottom: "6px" }}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setDetailsOpen(true);
          }}
          title={data?.reason || "Click to view sequential plan check details"}
          style={
            isEligible
              ? isLateral
                ? styles.lateralBadge
                : styles.eligibleBadge
              : styles.ineligibleBadge
          }
        >
          <span>{badgeLabel}</span>
          {(!isEligible || isSequential) && (
            <span style={styles.badgeSubHint}>• Details</span>
          )}
        </button>
      </div>

      {/* Details Modal via Portal (prevents table overflow clipping) */}
      {detailsOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setDetailsOpen(false)}
            style={styles.overlay}
          >
            <div onClick={(e) => e.stopPropagation()} style={styles.modalCard}>
              {/* Header */}
              <div
                style={{
                  ...styles.modalHeader,
                  background: isEligible
                    ? "linear-gradient(135deg, #15803d 0%, #16a34a 100%)"
                    : "linear-gradient(135deg, #991b1b 0%, #dc2626 100%)",
                }}
              >
                <div>
                  <div style={styles.modalHeaderEyebrow}>
                    {isEligible
                      ? "SEQUENTIAL PLAN ELIGIBLE"
                      : "SEQUENTIAL PLAN INELIGIBLE"}
                  </div>
                  <h3 style={styles.modalTitle}>
                    {participantName || "Participant"} — {badgeLabel}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailsOpen(false)}
                  aria-label="Close eligibility details"
                  style={styles.closeBtn}
                >
                  ×
                </button>
              </div>

              {/* Scrollable Body */}
              <div style={styles.modalBody}>
                {/* Summary Reason Box */}
                <div
                  style={{
                    ...styles.reasonBox,
                    background: isEligible ? "#f0fdf4" : "#fef2f2",
                    borderColor: isEligible ? "#bbf7d0" : "#fecaca",
                    color: isEligible ? "#166534" : "#991b1b",
                  }}
                >
                  <strong>Status Reason:</strong> {data?.reason || "-"}
                </div>

                {/* Sequence Metadata */}
                <div style={styles.metaGrid}>
                  <div style={styles.metaItem}>
                    <span style={styles.metaLabel}>Target Plan</span>
                    <span style={styles.metaValue}>
                      {data?.training_plan?.training_name || "-"}
                    </span>
                  </div>
                  <div style={styles.metaItem}>
                    <span style={styles.metaLabel}>Sequence Group</span>
                    <span style={styles.metaValue}>
                      {data?.sequence_group_name || "Non-Sequential"}
                    </span>
                  </div>
                  <div style={styles.metaItem}>
                    <span style={styles.metaLabel}>Sequence Step</span>
                    <span style={styles.metaValue}>
                      {data?.step_order ? `Step ${data.step_order}` : "N/A"}
                    </span>
                  </div>
                  <div style={styles.metaItem}>
                    <span style={styles.metaLabel}>Lateral Entry</span>
                    <span style={styles.metaValue}>
                      {isLateral ? "Yes" : "No"}
                    </span>
                  </div>
                </div>

                {/* Blocking Training Requests */}
                {blockingTRs.length > 0 && (
                  <div style={styles.sectionBlock}>
                    <h4 style={styles.sectionTitle}>
                      Blocking Training Request Details (Step{" "}
                      {blockingStep?.step_order})
                    </h4>
                    <div style={styles.cardList}>
                      {blockingTRs.map((tr) => (
                        <div key={tr.id} style={styles.detailCard}>
                          <div style={styles.detailCardTop}>
                            <strong>TR #{tr.id}</strong>
                            <span style={styles.pillAmber}>{tr.status}</span>
                          </div>
                          <div style={styles.detailGrid}>
                            <div>
                              <span style={styles.k}>Training Plan:</span>{" "}
                              {tr.training_plan_name || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>Financial Year:</span>{" "}
                              {tr.financial_year || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>District:</span>{" "}
                              {tr.district_name_en || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>Block:</span>{" "}
                              {tr.block_name_en || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>Partner:</span>{" "}
                              {tr.partner_name || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>Level:</span>{" "}
                              {tr.level || "-"}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Blocking / Failed Batches */}
                {blockingBatches.length > 0 && (
                  <div style={styles.sectionBlock}>
                    <h4 style={styles.sectionTitle}>
                      {blockingStep?.step_status === "FAILED_IN_COMPLETED_BATCH"
                        ? `Failed Batch Details (Step ${blockingStep?.step_order})`
                        : `Active Batch Details (Step ${blockingStep?.step_order})`}
                    </h4>
                    <div style={styles.cardList}>
                      {blockingBatches.map((b) => (
                        <div key={b.id} style={styles.detailCard}>
                          <div style={styles.detailCardTop}>
                            <strong>{b.code || `Batch #${b.id}`}</strong>
                            <span style={styles.pillRed}>{b.status}</span>
                          </div>
                          <div style={styles.detailGrid}>
                            <div>
                              <span style={styles.k}>Training Plan:</span>{" "}
                              {b.training_plan_name || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>Financial Year:</span>{" "}
                              {b.financial_year || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>Dates:</span>{" "}
                              {b.start_date || "-"} to {b.end_date || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>District / Block:</span>{" "}
                              {b.district_name_en || "-"} /{" "}
                              {b.block_name_en || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>Partner:</span>{" "}
                              {b.partner_name || "-"}
                            </div>
                            <div>
                              <span style={styles.k}>Centre:</span>{" "}
                              {b.centre?.venue_name || "-"}
                            </div>
                            {b.attendance_summary && (
                              <>
                                <div>
                                  <span style={styles.k}>Attendance:</span>{" "}
                                  {b.attendance_summary.days_present}/
                                  {b.attendance_summary.total_training_days} (
                                  {b.attendance_summary.attendance_percentage}%)
                                </div>
                                <div>
                                  <span style={styles.k}>Result:</span>{" "}
                                  {b.attendance_summary.is_dropout
                                    ? "Dropout"
                                    : b.attendance_summary.is_successful
                                      ? "Successful"
                                      : "Not Successful"}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Previous Steps Checked Breakdown */}
                {previousSteps.length > 0 && (
                  <div style={styles.sectionBlock}>
                    <h4 style={styles.sectionTitle}>
                      Previous Sequential Steps Checked
                    </h4>
                    <div style={styles.cardList}>
                      {previousSteps.map((st) => (
                        <div
                          key={`${st.step_order}-${st.training_plan_id}`}
                          style={styles.stepRow}
                        >
                          <div style={styles.stepRowHeader}>
                            <strong>
                              Step {st.step_order}: {st.training_plan_name}
                            </strong>
                            <span
                              style={
                                st.step_eligible
                                  ? st.is_lateral
                                    ? styles.pillTeal
                                    : styles.pillGreen
                                  : styles.pillRed
                              }
                            >
                              {st.step_status}
                            </span>
                          </div>
                          <div style={styles.stepReason}>{st.reason}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div style={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setDetailsOpen(false)}
                  style={styles.footerCloseBtn}
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

const badgeBase = {
  display: "inline-flex",
  alignItems: "center",
  gap: "5px",
  fontSize: "10.5px",
  fontWeight: 700,
  padding: "3px 8px",
  borderRadius: "5px",
  letterSpacing: "0.3px",
  border: "1px solid transparent",
  cursor: "pointer",
  lineHeight: 1.2,
};

const styles = {
  loadingBadge: {
    ...badgeBase,
    background: "#eff6ff",
    color: "#1d4ed8",
    borderColor: "#bfdbfe",
    cursor: "default",
  },
  miniSpinner: {
    width: "10px",
    height: "10px",
    border: "2px solid #bfdbfe",
    borderTopColor: "#2563eb",
    borderRadius: "50%",
    display: "inline-block",
    animation: "spin 0.8s linear infinite",
  },
  eligibleBadge: {
    ...badgeBase,
    background: "#dcfce7",
    color: "#15803d",
    borderColor: "#86efac",
  },
  lateralBadge: {
    ...badgeBase,
    background: "#ccfbf1",
    color: "#0f766e",
    borderColor: "#5eead4",
  },
  ineligibleBadge: {
    ...badgeBase,
    background: "#dc2626",
    color: "#ffffff",
    borderColor: "#b91c1c",
  },
  errorBadge: {
    ...badgeBase,
    background: "#fef3c7",
    color: "#b45309",
    borderColor: "#fcd34d",
  },
  badgeSubHint: {
    opacity: 0.85,
    fontWeight: 600,
    fontSize: "10px",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 99999,
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
  },
  modalCard: {
    width: "min(720px, 96vw)",
    maxHeight: "88vh",
    background: "#ffffff",
    borderRadius: "14px",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
  },
  modalHeader: {
    padding: "18px 22px",
    color: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
  },
  modalHeaderEyebrow: {
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "0.8px",
    opacity: 0.9,
    marginBottom: "4px",
  },
  modalTitle: {
    margin: 0,
    fontSize: "17px",
    fontWeight: 800,
  },
  closeBtn: {
    background: "rgba(255,255,255,0.2)",
    border: "none",
    color: "#ffffff",
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    fontSize: "20px",
    lineHeight: 1,
    cursor: "pointer",
    flexShrink: 0,
  },
  modalBody: {
    padding: "20px 22px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  reasonBox: {
    padding: "12px 14px",
    borderRadius: "8px",
    border: "1px solid",
    fontSize: "13.5px",
    lineHeight: 1.5,
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "10px",
  },
  metaItem: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "10px 12px",
    display: "flex",
    flexDirection: "column",
    gap: "3px",
  },
  metaLabel: {
    fontSize: "11px",
    fontWeight: 700,
    color: "#64748b",
    textTransform: "uppercase",
  },
  metaValue: {
    fontSize: "13px",
    fontWeight: 700,
    color: "#0f172a",
  },
  sectionBlock: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "14px",
    fontWeight: 800,
    color: "#1e293b",
    borderBottom: "1px solid #e2e8f0",
    paddingBottom: "6px",
  },
  cardList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  detailCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "12px 14px",
  },
  detailCardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
    fontSize: "14px",
    color: "#0f172a",
  },
  detailGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "6px 14px",
    fontSize: "12.5px",
    color: "#334155",
  },
  k: {
    fontWeight: 700,
    color: "#64748b",
  },
  stepRow: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "10px 12px",
  },
  stepRowHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    fontSize: "13px",
    color: "#0f172a",
    marginBottom: "4px",
    flexWrap: "wrap",
  },
  stepReason: {
    fontSize: "12px",
    color: "#475569",
    lineHeight: 1.45,
  },
  pillGreen: {
    background: "#dcfce7",
    color: "#15803d",
    padding: "2px 8px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 700,
  },
  pillTeal: {
    background: "#ccfbf1",
    color: "#0f766e",
    padding: "2px 8px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 700,
  },
  pillAmber: {
    background: "#fef3c7",
    color: "#b45309",
    padding: "2px 8px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 700,
  },
  pillRed: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "2px 8px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 700,
  },
  modalFooter: {
    padding: "12px 22px",
    borderTop: "1px solid #e2e8f0",
    background: "#f8fafc",
    display: "flex",
    justifyContent: "flex-end",
  },
  footerCloseBtn: {
    padding: "8px 20px",
    background: "#1e3a8a",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "13px",
    cursor: "pointer",
  },
};

// src\pages\TMS\DMMU\LateralEntryAcknowledgementModal.jsx
import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import api, { TMS_API } from "../../../api/axios";

export default function LateralEntryAcknowledgementModal({
  open,
  batchId,
  batchDetail,
  batchStatus,
  createdBy,
  onAcknowledged,
}) {
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Rejection modal state
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const participantType = useMemo(() => {
    const rawType = (batchDetail?.participant_type || "").toUpperCase();
    if (
      rawType === "TRAINER" ||
      rawType === "STAFF" ||
      rawType === "BENEFICIARY"
    ) {
      return rawType;
    }
    if ((batchDetail?.trainer_participations || []).length > 0)
      return "TRAINER";
    if ((batchDetail?.staff_participations || []).length > 0) return "STAFF";
    return "BENEFICIARY";
  }, [batchDetail]);

  // Only display participants marked as lateral entries across all 3 batch types.
  const lateralParticipants = useMemo(() => {
    if (participantType === "TRAINER") {
      return (batchDetail?.trainer_participations || []).filter(
        (item) => item?.is_lateral === true,
      );
    }
    if (participantType === "STAFF") {
      return (batchDetail?.staff_participations || []).filter(
        (item) => item?.is_lateral === true,
      );
    }
    return (batchDetail?.beneficiary_participations || []).filter(
      (item) => item?.is_lateral === true,
    );
  }, [batchDetail, participantType]);

  const tableHeadings = useMemo(() => {
    if (participantType === "TRAINER") {
      return [
        "S.No.",
        "Trainer Name",
        "Designation",
        "Theme",
        "District",
        "Block",
        "Mobile",
      ];
    }
    if (participantType === "STAFF") {
      return [
        "S.No.",
        "Staff Name",
        "Employee ID",
        "Designation",
        "District",
        "Block",
        "Mobile",
      ];
    }
    return [
      "S.No.",
      "Participant Name",
      "LOKOS ID",
      "District",
      "Block",
      "Panchayat",
      "Mobile",
    ];
  }, [participantType]);

  const getUsername = () => {
    try {
      const storedUser = sessionStorage.getItem("ps_user");

      if (!storedUser) return "User";

      try {
        const parsed = JSON.parse(storedUser);

        if (typeof parsed === "string") return parsed;

        return parsed?.username || parsed?.user_name || parsed?.name || "User";
      } catch {
        return storedUser;
      }
    } catch {
      return "User";
    }
  };

  const handleCancel = () => {
    navigate("/tms/batches-list/");
  };

  // Acknowledge lateral entries
  const handleAcknowledge = async () => {
    if (saving) return;

    // Validate batch status before submitting acknowledgement.
    if (!batchStatus) {
      setError("Batch status is not available. Please try again.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const username = getUsername();
      const now = new Date();

      const date = now.toLocaleDateString("en-IN");
      const time = now.toLocaleTimeString("en-IN");

      const remarks = `Acknowledge and approved by ${username} on ${date} at ${time}`;

      await TMS_API.batchRegisterHistory.create({
        batch: Number(batchId),
        created_by: Number(createdBy),
        status: "PENDING",
        remarks,
      });

      alert("Lateral entry participants acknowledged successfully.");

      if (onAcknowledged) {
        onAcknowledged();
      }
    } catch (err) {
      console.error("Lateral entry acknowledgement failed:", err);

      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Failed to acknowledge lateral entries. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Open the rejection form. Do not call the API here.
  const openRejectForm = () => {
    setRejectReason("");
    setError("");
    setRejectMode(true);
  };

  const closeRejectForm = () => {
    if (saving) return;

    setRejectMode(false);
    setRejectReason("");
    setError("");
  };

  // Reject only after the user enters a reason and confirms.
  const handleRejectBatch = async () => {
    if (saving) return;

    const reason = rejectReason.trim();

    if (!reason) {
      setError("Please enter a rejection reason.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await api.patch(`/tms/batch/${batchId}/approve-reject/`, {
        status: "REJECTED",
        rejection_reason: reason,
      });

      alert("Batch has been rejected and returned to the creator.");

      navigate("/tms/batches-list/");
    } catch (err) {
      console.error("Batch rejection failed:", err);

      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.response?.data?.rejection_reason?.[0] ||
          "Failed to reject batch. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  const modalRoot = document.body;

  const mainModal = (
    <div
      className="lateral-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lateral-entry-title"
      onClick={handleCancel}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100000,
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(3px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "16px",
      }}
    >
      <style>{`
.lateral-modal-footer-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.lateral-reject-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  margin-top: 22px;
  flex-wrap: wrap;
}
  /* =========================================
     LARGE DESKTOP - 1400px and above
  ========================================= */
  @media (min-width: 1400px) {
    .lateral-modal-content {
      width: min(1200px, 96vw) !important;
    }

    .lateral-modal-header {
      padding: 30px 34px !important;
    }

    .lateral-modal-body {
      padding: 26px 32px !important;
    }

    .lateral-modal-footer {
      padding: 20px 32px !important;
    }

    .lateral-responsive-table {
      font-size: 14px !important;
    }
  }

  /* =========================================
     LAPTOP - 1200px and below
  ========================================= */
  @media (max-width: 1200px) {
    .lateral-modal-content {
      width: 96vw !important;
      max-height: 94vh !important;
    }

    .lateral-modal-header {
      padding: 22px 24px !important;
    }

    .lateral-modal-body {
      padding: 20px 22px !important;
    }

    .lateral-modal-footer {
      padding: 16px 22px !important;
    }

    .lateral-responsive-table th,
    .lateral-responsive-table td {
      padding: 10px !important;
      font-size: 12px;
    }
  }

  /* =========================================
     TABLET / SMALL LAPTOP - 1024px and below
  ========================================= */
  @media (max-width: 1024px) {
    .lateral-modal-overlay {
      padding: 12px !important;
    }

    .lateral-modal-content {
      width: 98vw !important;
      max-height: 95vh !important;
    }

    .lateral-modal-header {
      padding: 20px !important;
    }

    .lateral-modal-header h2 {
      font-size: 24px !important;
    }

    .lateral-modal-body {
      padding: 18px !important;
    }

    .lateral-modal-footer {
      padding: 15px 18px !important;
    }

    .lateral-responsive-table {
      min-width: 850px;
    }
  }

  /* =========================================
     TABLET - 900px and below
     TABLE CONVERTS INTO CARDS
  ========================================= */
  @media (max-width: 900px) {
    .lateral-modal-overlay {
      align-items: flex-start !important;
      padding: 12px !important;
      overflow-y: auto;
    }

    .lateral-modal-content {
      width: 100% !important;
      max-height: none !important;
      margin: auto 0;
    }

    .lateral-modal-header {
      padding: 20px !important;
    }

    .lateral-modal-header h2 {
      font-size: 22px !important;
    }

    .lateral-modal-header p {
      font-size: 14px !important;
    }

    .lateral-modal-body {
      padding: 16px !important;
    }

    .lateral-table-wrapper {
      width: 100%;
      overflow: visible !important;
      border: none !important;
    }

    .lateral-responsive-table {
      display: block;
      width: 100% !important;
      min-width: 0 !important;
      border-collapse: separate !important;
    }

    .lateral-responsive-table thead {
      display: none;
    }

    .lateral-responsive-table tbody {
      display: block;
      width: 100%;
    }

    .lateral-responsive-table tbody tr {
      display: block;
      width: 100%;
      box-sizing: border-box;
      margin-bottom: 14px;
      padding: 8px 14px;
      background: #ffffff !important;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
    }

    .lateral-responsive-table tbody td {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      width: 100%;
      box-sizing: border-box;
      padding: 10px 0 !important;
      border-bottom: 1px solid #edf2f7 !important;
      white-space: normal !important;
      overflow-wrap: anywhere;
      text-align: right;
      font-size: 13px !important;
    }

    .lateral-responsive-table tbody td:last-child {
      border-bottom: none !important;
    }

    .lateral-responsive-table tbody td::before {
      content: attr(data-label);
      flex: 0 0 40%;
      max-width: 40%;
      color: #64748b;
      font-weight: 700;
      text-align: left;
      overflow-wrap: anywhere;
    }

    .lateral-responsive-table tbody td[colspan] {
      display: block;
      text-align: center !important;
    }

    .lateral-responsive-table tbody td[colspan]::before {
      display: none;
    }

    .lateral-modal-footer {
      align-items: stretch !important;
      gap: 14px !important;
    }

    .lateral-modal-footer-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      justify-content: flex-end;
    }

    .lateral-reject-content {
      max-height: 90vh;
      overflow-y: auto;
    }
  }

  /* =========================================
     MOBILE - 600px and below
  ========================================= */
  @media (max-width: 600px) {
    .lateral-modal-overlay {
      padding: 8px !important;
    }

    .lateral-modal-content {
      width: 100% !important;
      border-radius: 10px !important;
    }

    .lateral-modal-header {
      padding: 17px !important;
      border-radius: 10px 10px 0 0 !important;
    }

    .lateral-modal-header h2 {
      font-size: 19px !important;
      line-height: 1.4 !important;
    }

    .lateral-modal-header p {
      font-size: 13px !important;
      line-height: 1.65 !important;
    }

    .lateral-modal-header div {
      max-width: 100%;
      box-sizing: border-box;
    }

    .lateral-modal-body {
      padding: 13px !important;
    }

    .lateral-modal-body h3 {
      font-size: 15px !important;
    }

    .lateral-modal-footer {
      flex-direction: column;
      padding: 14px !important;
      gap: 12px !important;
    }

    .lateral-modal-footer > button,
    .lateral-modal-footer-actions button {
      width: 100%;
      box-sizing: border-box;
      text-align: center;
    }

    .lateral-modal-footer-actions {
      width: 100%;
      flex-direction: column;
    }

    .lateral-responsive-table tbody tr {
      padding: 7px 11px;
      margin-bottom: 12px;
    }

    .lateral-responsive-table tbody td {
      font-size: 12px !important;
      gap: 8px;
    }

    .lateral-responsive-table tbody td::before {
      flex-basis: 38%;
      max-width: 38%;
      font-size: 12px;
    }

    .lateral-reject-overlay {
      padding: 10px !important;
      align-items: center !important;
    }

    .lateral-reject-content {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box;
      padding: 18px !important;
      max-height: 92vh;
      overflow-y: auto;
    }

    .lateral-reject-content h3 {
      font-size: 18px !important;
    }

    .lateral-reject-actions {
      display: flex;
      flex-direction: column-reverse;
      gap: 10px;
      margin-top: 18px;
    }

    .lateral-reject-actions button {
      width: 100%;
      box-sizing: border-box;
    }
  }

  /* =========================================
     SMALL MOBILE - 400px and below
  ========================================= */
  @media (max-width: 390px) {
    .lateral-modal-overlay {
      padding: 5px !important;
    }

    .lateral-modal-header {
      padding: 14px !important;
    }

    .lateral-modal-header h2 {
      font-size: 17px !important;
    }

    .lateral-modal-body {
      padding: 10px !important;
    }

    .lateral-modal-footer {
      padding: 11px !important;
    }

    .lateral-responsive-table tbody tr {
      padding: 6px 10px;
    }

    .lateral-responsive-table tbody td {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      text-align: left;
      padding: 9px 0 !important;
    }

    .lateral-responsive-table tbody td::before {
      flex: none;
      max-width: 100%;
      font-size: 11px;
    }

    .lateral-reject-content {
      padding: 14px !important;
    }
  }
    /* TABLE CARD CONVERSION */
  @media (max-width: 900px) {

    .lateral-modal-content {
      width: 100% !important;
      max-width: 100% !important;
      max-height: none !important;
      overflow-x: hidden !important;
    }

    .lateral-table-wrapper {
      width: 100% !important;
      max-width: 100% !important;
      overflow: visible !important;
      border: none !important;
    }

    .lateral-responsive-table {
      display: block !important;
      width: 100% !important;
      min-width: 0 !important;
      max-width: 100% !important;
      table-layout: fixed !important;
      border-collapse: separate !important;
    }

    .lateral-responsive-table thead {
      display: none !important;
    }

    .lateral-responsive-table tbody {
      display: block !important;
      width: 100% !important;
    }

    /* Each participant becomes a separate card */
    .lateral-responsive-table tbody tr {
      display: block !important;
      width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
      margin: 0 0 15px 0 !important;
      padding: 10px 14px !important;
      background: #ffffff !important;
      border: 1px solid #e2e8f0 !important;
      border-radius: 12px !important;
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
    }

    /* Each field inside the participant card */
    .lateral-responsive-table tbody tr td {
      display: flex !important;
      justify-content: space-between !important;
      align-items: flex-start !important;
      width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
      padding: 10px 0 !important;
      border-bottom: 1px solid #edf2f7 !important;
      white-space: normal !important;
      overflow-wrap: anywhere !important;
      word-break: break-word !important;
      text-align: right !important;
      font-size: 13px !important;
    }

    .lateral-responsive-table tbody tr td:last-child {
      border-bottom: none !important;
    }

    /* Field labels */
    .lateral-responsive-table tbody tr td::before {
      content: attr(data-label) !important;
      display: block !important;
      flex: 0 0 40% !important;
      max-width: 40% !important;
      color: #64748b !important;
      font-weight: 700 !important;
      text-align: left !important;
      overflow-wrap: anywhere !important;
    }

    /* Empty participant message */
    .lateral-responsive-table tbody tr td[colspan] {
      display: block !important;
      text-align: center !important;
    }

    .lateral-responsive-table tbody tr td[colspan]::before {
      display: none !important;
    }
  }

  /* MOBILE */
  @media (max-width: 600px) {
    .lateral-modal-content {
      width: 100% !important;
    }

    .lateral-responsive-table tbody tr {
      padding: 8px 12px !important;
    }

    .lateral-responsive-table tbody tr td {
      font-size: 12px !important;
      gap: 8px;
    }

    .lateral-responsive-table tbody tr td::before {
      flex-basis: 38% !important;
      max-width: 38% !important;
      font-size: 12px !important;
    }
  }

  /* SMALL MOBILE */
  @media (max-width: 390px) {
    .lateral-responsive-table tbody tr td {
      flex-direction: column !important;
      align-items: flex-start !important;
      gap: 4px !important;
      text-align: left !important;
    }

    .lateral-responsive-table tbody tr td::before {
      flex: none !important;
      max-width: 100% !important;
      font-size: 11px !important;
    }
  }
`}</style>
      ;
      <div
        className="lateral-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(1100px, 98vw)",
          maxHeight: "92vh",
          overflowY: "auto",
          background: "#ffffff",
          borderRadius: "14px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          position: "relative",
        }}
      >
        {/* Enhanced Important Header */}
        <div
          className="lateral-modal-header"
          style={{
            padding: "26px 28px",
            background: "linear-gradient(135deg, #7f1d1d 0%, #b91c1c 100%)",
            borderBottom: "5px solid #fbbf24",
            borderRadius: "14px 14px 0 0",
            color: "#ffffff",
          }}
        >
          {/* Important Badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "7px 15px",
              marginBottom: "16px",
              background: "#fef2f2",
              color: "#991b1b",
              borderRadius: "5px",
              fontWeight: 900,
              fontSize: "13px",
              letterSpacing: "1px",
              border: "1px solid #fecaca",
              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            }}
          >
            <span style={{ fontSize: "17px" }}>⚠</span>
            IMPORTANT NOTICE
          </div>

          {/* Main Heading */}
          <h2
            id="lateral-entry-title"
            style={{
              margin: 0,
              color: "#ffffff",
              fontSize: "clamp(22px, 3vw, 30px)",
              fontWeight: 900,
              lineHeight: 1.35,
              letterSpacing: "0.3px",
              textTransform: "uppercase",
              textShadow: "0 2px 5px rgba(0,0,0,0.25)",
            }}
          >
            Verify Lateral Entry Participants
          </h2>

          {/* Subheading */}
          <div
            style={{
              display: "inline-block",
              marginTop: "12px",
              padding: "8px 13px",
              background: "rgba(255,255,255,0.15)",
              borderLeft: "4px solid #fbbf24",
              color: "#ffffff",
              fontSize: "15px",
              fontWeight: 800,
              letterSpacing: "0.4px",
            }}
          >
            ACTION REQUIRED BEFORE BATCH APPROVAL
          </div>

          {/* English Instruction */}
          <p
            style={{
              margin: "18px 0 0",
              color: "#ffffff",
              fontSize: "15px",
              fontWeight: 500,
              lineHeight: 1.8,
            }}
          >
            The following candidates do not have previous training records in
            the system. They have been directly enrolled in this module. Please
            verify that these candidates have completed their previous training
            offline before acknowledging.
          </p>

          {/* Hindi Instruction */}
          <div
            style={{
              marginTop: "14px",
              padding: "13px 15px",
              background: "rgba(255,255,255,0.12)",
              borderRadius: "7px",
              border: "1px solid rgba(255,255,255,0.25)",
            }}
          >
            <p
              style={{
                margin: 0,
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: 600,
                lineHeight: 1.8,
              }}
            >
              क्या आप पुष्टि करते हैं कि इन प्रतिभागियों ने अपने सभी पिछले
              मॉड्यूलों का प्रशिक्षण पूर्ण कर लिया है?
            </p>
          </div>

          {/* Important Reminder */}
          <div
            style={{
              marginTop: "16px",
              display: "flex",
              alignItems: "flex-start",
              gap: "10px",
              padding: "12px 14px",
              background: "#fef3c7",
              color: "#78350f",
              borderRadius: "7px",
              fontSize: "13px",
              fontWeight: 800,
              lineHeight: 1.6,
            }}
          >
            {/* <span style={{ fontSize: "18px" }}>!</span> */}
            <span>
              Please carefully verify the participant details and confirm
              offline training completion before proceeding with batch approval.
            </span>
          </div>
        </div>

        {/* Participant table */}
        <div className="lateral-modal-body">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "15px",
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: "17px",
                color: "#0f172a",
              }}
            >
              Lateral Entry Participants
            </h3>

            <span
              style={{
                background: "#ffedd5",
                color: "#9a3412",
                borderRadius: "20px",
                padding: "6px 13px",
                fontWeight: 700,
                fontSize: "13px",
              }}
            >
              Total: {lateralParticipants.length}
            </span>
          </div>

          <div className="lateral-table-wrapper">
            <table className="lateral-responsive-table">
              <thead>
                <tr style={{ background: "#f1f5f9" }}>
                  {tableHeadings.map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "13px 12px",
                        textAlign: "left",
                        color: "#334155",
                        borderBottom: "1px solid #cbd5e1",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {lateralParticipants.length > 0 ? (
                  lateralParticipants.map((item, index) => {
                    if (participantType === "TRAINER") {
                      const tr = item?.trainer || {};
                      const mt = tr?.trainer || {};

                      return (
                        <tr
                          key={item?.id || tr?.id || index}
                          style={{
                            background: index % 2 === 0 ? "#ffffff" : "#f8fafc",
                          }}
                        >
                          <td style={tableCellStyle} data-label="S.No.">
                            {index + 1}
                          </td>

                          <td style={tableCellStyle} data-label="Trainer Name">
                            {tr?.full_name || mt?.full_name || "-"}
                          </td>

                          <td style={tableCellStyle} data-label="Designation">
                            {mt?.designation || tr?.designation || "-"}
                          </td>

                          <td style={tableCellStyle} data-label="Theme">
                            {mt?.theme?.theme_name || "-"}
                          </td>

                          <td style={tableCellStyle} data-label="District">
                            {tr?.district_name_en ||
                              batchDetail?.district_name_en ||
                              "-"}
                          </td>

                          <td style={tableCellStyle} data-label="Block">
                            {tr?.block_name_en || "-"}
                          </td>

                          <td style={tableCellStyle} data-label="Mobile">
                            {tr?.mobile_no || mt?.mobile_no || "-"}
                          </td>
                        </tr>
                      );
                    }

                    if (participantType === "STAFF") {
                      const st = item?.staff || {};

                      return (
                        <tr
                          key={item?.id || st?.id || index}
                          style={{
                            background: index % 2 === 0 ? "#ffffff" : "#f8fafc",
                          }}
                        >
                          <td style={tableCellStyle} data-label="S.No.">
                            {index + 1}
                          </td>

                          <td style={tableCellStyle} data-label="Staff Name">
                            {st?.full_name || "-"}
                          </td>

                          <td style={tableCellStyle} data-label="Employee ID">
                            {st?.employee_id || "-"}
                          </td>

                          <td style={tableCellStyle} data-label="Designation">
                            {st?.designation || "-"}
                          </td>

                          <td style={tableCellStyle} data-label="District">
                            {st?.district_name_en ||
                              batchDetail?.district_name_en ||
                              "-"}
                          </td>

                          <td style={tableCellStyle} data-label="Block">
                            {st?.block_name_en || "-"}
                          </td>

                          <td style={tableCellStyle} data-label="Mobile">
                            {st?.mobile || "-"}
                          </td>
                        </tr>
                      );
                    }

                    const beneficiary = item?.beneficiary || {};

                    return (
                      <tr
                        key={item?.id || beneficiary?.id || index}
                        style={{
                          background: index % 2 === 0 ? "#ffffff" : "#f8fafc",
                        }}
                      >
                        <td style={tableCellStyle} data-label="S.No.">
                          {index + 1}
                        </td>

                        <td
                          style={tableCellStyle}
                          data-label="Participant Name"
                        >
                          {beneficiary?.member_name || "-"}
                        </td>

                        <td style={tableCellStyle} data-label="LOKOS ID">
                          {beneficiary?.lokos_member_code || "-"}
                        </td>

                        <td style={tableCellStyle} data-label="District">
                          {beneficiary?.district_name_en || "-"}
                        </td>

                        <td style={tableCellStyle} data-label="Block">
                          {beneficiary?.block_name_en || "-"}
                        </td>

                        <td style={tableCellStyle} data-label="Panchayat">
                          {beneficiary?.panchayat_name_en || "-"}
                        </td>

                        <td style={tableCellStyle} data-label="Mobile">
                          {beneficiary?.mobile || "-"}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={tableHeadings.length}
                      style={{
                        padding: "25px",
                        textAlign: "center",
                        color: "#64748b",
                      }}
                    >
                      No lateral entry participants found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Confirmation notice */}
          <div
            style={{
              marginTop: "20px",
              padding: "15px",
              borderRadius: "8px",
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              color: "#1e40af",
              fontSize: "13px",
              lineHeight: 1.6,
            }}
          >
            <strong>Confirmation:</strong> By clicking "Acknowledge & Continue",
            you confirm that you have verified the above participants and their
            offline training completion.
          </div>

          {error && !rejectMode && <div style={errorStyle}>{error}</div>}
        </div>

        {/* Footer */}
        <div
          className="lateral-modal-footer"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
            padding: "17px 26px",
            borderTop: "1px solid #e2e8f0",
            background: "#f8fafc",
            borderRadius: "0 0 14px 14px",
          }}
        >
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            style={secondaryButtonStyle}
          >
            Back To Batch List
          </button>

          <div className="lateral-modal-footer-actions">
            <button
              type="button"
              onClick={openRejectForm}
              disabled={saving}
              style={dangerButtonStyle}
            >
              Reject Batch
            </button>

            <button
              type="button"
              onClick={handleAcknowledge}
              disabled={saving || lateralParticipants.length === 0}
              style={{
                ...primaryButtonStyle,
                opacity: saving || lateralParticipants.length === 0 ? 0.6 : 1,
                cursor:
                  saving || lateralParticipants.length === 0
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              {saving ? "Processing..." : "Acknowledge & Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Render the rejection form in a separate portal.
  // This ensures it always appears above the lateral-entry modal.
  const rejectionModal = rejectMode ? (
    <div
      className="lateral-reject-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-batch-title"
      onClick={closeRejectForm}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100010,
        background: "rgba(15, 23, 42, 0.75)",
        backdropFilter: "blur(4px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "16px",
      }}
    >
      <div
        className="lateral-reject-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(540px, 95vw)",
          background: "#ffffff",
          borderRadius: "13px",
          padding: "25px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          borderTop: "5px solid #dc2626",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "18px",
          }}
        >
          <h3
            id="reject-batch-title"
            style={{
              margin: 0,
              fontSize: "20px",
              color: "#991b1b",
              fontWeight: 800,
            }}
          >
            Reject Batch
          </h3>

          <button
            type="button"
            onClick={closeRejectForm}
            disabled={saving}
            aria-label="Close rejection form"
            style={{
              border: "none",
              background: "transparent",
              fontSize: "27px",
              color: "#64748b",
              cursor: "pointer",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "8px",
            padding: "12px",
            marginBottom: "18px",
            color: "#991b1b",
            fontSize: "13px",
            lineHeight: 1.5,
          }}
        >
          You are about to reject this batch. Please provide a clear reason for
          rejection. The reason will be shared with the batch creator.
        </div>

        <label
          htmlFor="batch-rejection-reason"
          style={{
            display: "block",
            marginBottom: "8px",
            color: "#334155",
            fontSize: "14px",
            fontWeight: 700,
          }}
        >
          Rejection Reason <span style={{ color: "#dc2626" }}>*</span>
        </label>

        <textarea
          id="batch-rejection-reason"
          value={rejectReason}
          onChange={(e) => {
            setRejectReason(e.target.value);
            setError("");
          }}
          placeholder="Enter the reason for rejecting this batch..."
          rows={5}
          disabled={saving}
          autoFocus
          style={{
            width: "100%",
            boxSizing: "border-box",
            resize: "vertical",
            padding: "12px",
            border: "1px solid #cbd5e1",
            borderRadius: "8px",
            fontSize: "14px",
            lineHeight: 1.5,
            outline: "none",
            color: "#0f172a",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "7px",
            fontSize: "12px",
            color: "#64748b",
          }}
        >
          <span>Rejection reason is mandatory.</span>
          <span>{rejectReason.length} characters</span>
        </div>

        {error && <div style={errorStyle}>{error}</div>}

        <div className="lateral-reject-actions">
          <button
            type="button"
            onClick={closeRejectForm}
            disabled={saving}
            style={secondaryButtonStyle}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleRejectBatch}
            disabled={saving || !rejectReason.trim()}
            style={{
              ...dangerButtonStyle,
              opacity: saving || !rejectReason.trim() ? 0.6 : 1,
              cursor:
                saving || !rejectReason.trim() ? "not-allowed" : "pointer",
            }}
          >
            {saving ? "Rejecting..." : "Confirm Rejection"}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      {createPortal(mainModal, modalRoot)}
      {rejectMode && createPortal(rejectionModal, modalRoot)}
    </>
  );
}

const tableCellStyle = {
  padding: "12px",
  borderBottom: "1px solid #e2e8f0",
  color: "#334155",
  whiteSpace: "nowrap",
};

const secondaryButtonStyle = {
  padding: "10px 17px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#334155",
  fontWeight: 700,
  fontSize: "13px",
  cursor: "pointer",
};

const primaryButtonStyle = {
  padding: "11px 19px",
  borderRadius: "8px",
  border: "none",
  background: "#2563eb",
  color: "#ffffff",
  fontWeight: 700,
  fontSize: "13px",
  cursor: "pointer",
};

const dangerButtonStyle = {
  padding: "11px 19px",
  borderRadius: "8px",
  border: "none",
  background: "#dc2626",
  color: "#ffffff",
  fontWeight: 700,
  fontSize: "13px",
  cursor: "pointer",
};

const errorStyle = {
  marginTop: "15px",
  padding: "11px 13px",
  background: "#fef2f2",
  color: "#b91c1c",
  border: "1px solid #fecaca",
  borderRadius: "7px",
  fontSize: "13px",
};

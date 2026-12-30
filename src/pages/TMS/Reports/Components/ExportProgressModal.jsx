// src/pages/TMS/Reports/Components/ExportProgressModal.jsx
import React from "react";
import { ReportButton } from "./ReportButtons";

export default function ExportProgressModal({
  isOpen = false,
  status = "idle", // "queued" | "processing" | "downloading" | "completed" | "failed"
  progress = 0,
  processedRows = 0,
  totalRows = 0,
  elapsedSeconds = 0,
  message = "",
  filename = "",
  error = null,
  onDownloadAgain,
  onClose,
}) {
  if (!isOpen) return null;

  const isDone = status === "completed";
  const isFailed = status === "failed";
  const isRunning = !isDone && !isFailed;
  const clampedPct = Math.max(0, Math.min(100, Number(progress) || 0));

  return (
    <div
      role="presentation"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 25000,
        background: "rgba(15, 23, 42, 0.6)",
        backdropFilter: "blur(5px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 18,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tms-export-modal-title"
        style={{
          width: "100%",
          maxWidth: 480,
          background: "#ffffff",
          borderRadius: 14,
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.3)",
          border: "1px solid #cbd5e1",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 20px",
            background: isFailed ? "#dc2626" : isDone ? "#16a34a" : "#1e3a8a",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h3
            id="tms-export-modal-title"
            style={{ margin: 0, fontSize: 16, fontWeight: 700 }}
          >
            {isFailed
              ? "Excel Export Failed"
              : isDone
                ? "Excel Export Completed"
                : "Generating Excel Report..."}
          </h3>
          <span
            style={{
              fontSize: 14,
              fontWeight: 800,
              background: "rgba(255,255,255,0.2)",
              padding: "3px 10px",
              borderRadius: 999,
            }}
          >
            {clampedPct}%
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: "20px 22px" }}>
          {/* Progress Bar */}
          <div
            style={{
              width: "100%",
              height: 14,
              background: "#e2e8f0",
              borderRadius: 999,
              overflow: "hidden",
              marginBottom: 14,
            }}
          >
            <div
              style={{
                width: `${clampedPct}%`,
                height: "100%",
                background: isFailed
                  ? "#dc2626"
                  : isDone
                    ? "linear-gradient(90deg, #16a34a 0%, #22c55e 100%)"
                    : "linear-gradient(90deg, #2563eb 0%, #3d6ba6 100%)",
                transition: "width 0.35s ease",
              }}
            />
          </div>

          {/* Live Status Text */}
          <p
            style={{
              margin: "0 0 12px",
              fontSize: 14,
              fontWeight: 600,
              color: isFailed ? "#b91c1c" : "#1e293b",
            }}
          >
            {isFailed
              ? error || "An error occurred while generating the Excel file."
              : message || "Preparing report data..."}
          </p>

          {/* Metrics Grid */}
          {!isFailed && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 10,
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: 8,
                padding: 12,
                fontSize: 12.5,
                color: "#475569",
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: "#64748b" }}>
                  Rows Processed
                </div>
                <div
                  style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}
                >
                  {Number(processedRows || 0).toLocaleString()}
                  {totalRows > 0
                    ? ` / ${Number(totalRows).toLocaleString()}`
                    : ""}
                </div>
              </div>
              <div>
                <div style={{ fontWeight: 700, color: "#64748b" }}>
                  Elapsed Time
                </div>
                <div
                  style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}
                >
                  {Number(elapsedSeconds || 0).toFixed(1)}s
                </div>
              </div>
              {filename && (
                <div style={{ gridColumn: "1 / -1", wordBreak: "break-all" }}>
                  <div style={{ fontWeight: 700, color: "#64748b" }}>File</div>
                  <div style={{ fontWeight: 600, color: "#1e3a8a" }}>
                    {filename}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 20,
            }}
          >
            {isDone && onDownloadAgain && (
              <ReportButton variant="success" onClick={onDownloadAgain}>
                Download Again
              </ReportButton>
            )}
            <ReportButton
              variant={isRunning ? "secondary" : "primary"}
              onClick={onClose}
            >
              {isRunning ? "Cancel / Hide" : "Close"}
            </ReportButton>
          </div>
        </div>
      </div>
    </div>
  );
}

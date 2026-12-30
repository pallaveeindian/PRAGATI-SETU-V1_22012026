// src/pages/TMS/Reports/Components/ReportButtons.jsx
import React from "react";

const VARIANT_STYLES = {
  primary: {
    background: "#3d6ba6",
    color: "#ffffff",
    border: "1px solid #355e93",
  },
  success: {
    background: "#16a34a",
    color: "#ffffff",
    border: "1px solid #15803d",
  },
  secondary: {
    background: "#ffffff",
    color: "#2b4e72",
    border: "1px solid #a7c6ed",
  },
  danger: {
    background: "#dc2626",
    color: "#ffffff",
    border: "1px solid #b91c1c",
  },
  warning: {
    background: "#f59e0b",
    color: "#ffffff",
    border: "1px solid #d97706",
  },
};

export function ReportButton({
  variant = "primary",
  disabled = false,
  loading = false,
  onClick,
  type = "button",
  style = {},
  children,
  ...rest
}) {
  const palette = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className="tms-rpt-btn"
      style={{
        ...palette,
        opacity: isDisabled ? 0.65 : 1,
        cursor: isDisabled ? "not-allowed" : "pointer",
        ...style,
      }}
      {...rest}
    >
      {loading && <span className="tms-rpt-btn-spinner" />}
      {children}
      <style>{`
        .tms-rpt-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 8px 16px;
          border-radius: 7px;
          font-size: 13.5px;
          font-weight: 600;
          white-space: nowrap;
          transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
        }
        .tms-rpt-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(15, 23, 42, 0.14);
        }
        .tms-rpt-btn-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.4);
          border-top-color: currentColor;
          border-radius: 50%;
          animation: tmsRptSpin 0.8s linear infinite;
          flex-shrink: 0;
        }
      `}</style>
    </button>
  );
}

export function FetchButton({
  loading = false,
  label = "Fetch Report",
  ...props
}) {
  return (
    <ReportButton variant="primary" loading={loading} {...props}>
      {loading ? "Fetching..." : label}
    </ReportButton>
  );
}

export function ResetButton({ label = "Reset Filters", ...props }) {
  return (
    <ReportButton variant="secondary" {...props}>
      {label}
    </ReportButton>
  );
}

export function ExportExcelButton({
  exporting = false,
  progress = 0,
  label = "Export Excel (.xlsx)",
  ...props
}) {
  return (
    <ReportButton variant="success" loading={exporting} {...props}>
      {exporting ? `Exporting (${progress}%)...` : label}
    </ReportButton>
  );
}

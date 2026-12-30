// src/pages/TMS/Reports/Components/ReportFilterPanel.jsx
import React from "react";
import { FetchButton, ResetButton } from "./ReportButtons";

export function FilterSelect({
  label,
  value,
  onChange,
  options = [],
  placeholder = "All",
  includePlaceholder = true,
  disabled = false,
  required = false,
  locked = false,
}) {
  return (
    <div className="tms-rpt-field">
      {label && (
        <label className="tms-rpt-label">
          <span>
            {label}
            {required && <span style={{ color: "#dc2626" }}> *</span>}
          </span>
          {locked && <span className="tms-rpt-lock-pill">Locked</span>}
        </label>
      )}
      <select
        className="tms-rpt-input"
        value={value ?? ""}
        disabled={disabled || locked}
        onChange={(e) => onChange(e.target.value)}
      >
        {includePlaceholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FilterInput({
  label,
  value,
  onChange,
  placeholder = "",
  type = "text",
  disabled = false,
  required = false,
}) {
  return (
    <div className="tms-rpt-field">
      {label && (
        <label className="tms-rpt-label">
          <span>
            {label}
            {required && <span style={{ color: "#dc2626" }}> *</span>}
          </span>
        </label>
      )}
      <input
        type={type}
        className="tms-rpt-input"
        value={value ?? ""}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default function ReportFilterPanel({
  title = "Report Filters",
  badgeText = "",
  loading = false,
  onFetch,
  onReset,
  fetchLabel = "Fetch Report",
  extraActions = null,
  children,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (typeof onFetch === "function") onFetch();
  };

  return (
    <form onSubmit={handleSubmit} className="tms-rpt-filter-card">
      <div className="tms-rpt-filter-header">
        <span className="tms-rpt-filter-title">{title}</span>
        {badgeText && <span className="tms-rpt-filter-badge">{badgeText}</span>}
      </div>

      <div className="tms-rpt-filter-grid">{children}</div>

      <div className="tms-rpt-filter-footer">
        {onReset && <ResetButton onClick={onReset} disabled={loading} />}
        {extraActions}
        {onFetch && (
          <FetchButton type="submit" loading={loading} label={fetchLabel} />
        )}
      </div>

      <style>{`
        .tms-rpt-filter-card {
          background: #e4ecf5;
          padding: 16px 18px;
          border-radius: 10px;
          margin-bottom: 16px;
          border: 2px solid #3d6ba6;
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.05);
        }
        .tms-rpt-filter-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 14px;
          padding-bottom: 8px;
          border-bottom: 1px solid #c3d6ec;
        }
        .tms-rpt-filter-title {
          font-size: 14px;
          font-weight: 700;
          color: #1e3a5f;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }
        .tms-rpt-filter-badge {
          font-size: 12px;
          font-weight: 600;
          color: #1e40af;
          background: #dbeafe;
          border: 1px solid #93c5fd;
          padding: 3px 10px;
          border-radius: 999px;
        }
        .tms-rpt-filter-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
          gap: 12px 14px;
          align-items: end;
        }
        .tms-rpt-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }
        .tms-rpt-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          font-size: 12px;
          font-weight: 700;
          color: #2b4e72;
        }
        .tms-rpt-lock-pill {
          font-size: 10px;
          font-weight: 700;
          color: #475569;
          background: #e2e8f0;
          border: 1px solid #cbd5e1;
          padding: 1px 6px;
          border-radius: 4px;
        }
        .tms-rpt-input {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #3d6ba6;
          border-radius: 6px;
          padding: 8px 10px;
          background: #ffffff;
          color: #0f172a;
          outline: none;
          font-size: 13.5px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .tms-rpt-input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 2px rgba(61, 107, 166, 0.22);
        }
        .tms-rpt-input:disabled {
          background-color: #f1f5f9;
          color: #475569;
          cursor: not-allowed;
          border-color: #cbd5e1;
          font-weight: 600;
        }
        .tms-rpt-filter-footer {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 16px;
          padding-top: 12px;
          border-top: 1px solid #c3d6ec;
        }
        @media (max-width: 600px) {
          .tms-rpt-filter-grid {
            grid-template-columns: 1fr;
          }
          .tms-rpt-filter-footer {
            justify-content: stretch;
          }
          .tms-rpt-filter-footer > * {
            flex: 1 1 100%;
          }
        }
      `}</style>
    </form>
  );
}

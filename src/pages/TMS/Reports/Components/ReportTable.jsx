// src/pages/TMS/Reports/Components/ReportTable.jsx
import React from "react";

const DEFAULT_PAGE_SIZES = [25, 50, 100, 250, 500, "ALL"];

export default function ReportTable({
  columns = [],
  rows = [],
  loading = false,
  totalCount = 0,
  currentPage = 1,
  totalPages = 1,
  pageSize = 25,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  onPageChange,
  onPageSizeChange,
  emptyMessage = "No records found matching the selected filters.",
  rowKey = (row, idx) => row?.id ?? idx,
  summaryStrip = null,
}) {
  const isAll = String(pageSize).toUpperCase() === "ALL";
  const numericPageSize = isAll ? rows.length || 1 : Number(pageSize) || 25;
  const startIndex =
    rows.length === 0 ? 0 : isAll ? 1 : (currentPage - 1) * numericPageSize + 1;
  const endIndex = isAll
    ? rows.length
    : Math.min(currentPage * numericPageSize, totalCount);

  return (
    <div className="tms-rpt-table-card">
      {summaryStrip && (
        <div className="tms-rpt-summary-strip">{summaryStrip}</div>
      )}

      <div className="tms-rpt-table-scroll">
        <table className="tms-rpt-table">
          <thead>
            <tr>
              <th style={{ width: 64 }}>S.No.</th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    minWidth: col.minWidth || 120,
                    textAlign: col.align || "center",
                  }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} className="tms-rpt-empty-cell">
                  <div className="tms-rpt-inline-loader">
                    <div className="tms-rpt-inline-spinner" />
                    <span>Loading report data...</span>
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="tms-rpt-empty-cell">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const serialNo = isAll
                  ? idx + 1
                  : (currentPage - 1) * numericPageSize + idx + 1;

                return (
                  <tr key={rowKey(row, idx)}>
                    <td style={{ fontWeight: 600, textAlign: "center" }}>
                      {serialNo}
                    </td>
                    {columns.map((col) => {
                      const raw = row?.[col.key];
                      const rendered =
                        typeof col.render === "function"
                          ? col.render(raw, row, idx)
                          : raw !== null && raw !== undefined && raw !== ""
                            ? String(raw)
                            : "—";

                      return (
                        <td
                          key={col.key}
                          style={{
                            textAlign: col.align || "left",
                            whiteSpace: col.wrap ? "normal" : "nowrap",
                            ...(col.cellStyle || {}),
                          }}
                        >
                          {rendered}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Server-Side Pagination Footer */}
      <div className="tms-rpt-pagination">
        <div className="tms-rpt-page-meta">
          Showing <strong>{startIndex.toLocaleString()}</strong> to{" "}
          <strong>{endIndex.toLocaleString()}</strong> of{" "}
          <strong style={{ color: "#0f172a" }}>
            {Number(totalCount || 0).toLocaleString()}
          </strong>{" "}
          total records
        </div>

        <div className="tms-rpt-page-controls">
          <div className="tms-rpt-pagesize-wrap">
            <label htmlFor="tms-rpt-pagesize-select">Rows per page:</label>
            <select
              id="tms-rpt-pagesize-select"
              value={String(pageSize)}
              disabled={loading}
              onChange={(e) => {
                const val = e.target.value;
                onPageSizeChange?.(val === "ALL" ? "ALL" : Number(val));
              }}
            >
              {pageSizeOptions.map((opt) => (
                <option key={String(opt)} value={String(opt)}>
                  {opt === "ALL" ? "ALL" : opt}
                </option>
              ))}
            </select>
          </div>

          <div className="tms-rpt-page-nav">
            <span className="tms-rpt-page-indicator">
              Page {currentPage} of {Math.max(1, totalPages)}
            </span>
            <button
              type="button"
              className="tms-rpt-page-btn"
              disabled={loading || isAll || currentPage <= 1}
              onClick={() => onPageChange?.(1)}
            >
              First
            </button>
            <button
              type="button"
              className="tms-rpt-page-btn"
              disabled={loading || isAll || currentPage <= 1}
              onClick={() => onPageChange?.(currentPage - 1)}
            >
              Prev
            </button>
            <button
              type="button"
              className="tms-rpt-page-btn"
              disabled={loading || isAll || currentPage >= totalPages}
              onClick={() => onPageChange?.(currentPage + 1)}
            >
              Next
            </button>
            <button
              type="button"
              className="tms-rpt-page-btn"
              disabled={loading || isAll || currentPage >= totalPages}
              onClick={() => onPageChange?.(totalPages)}
            >
              Last
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .tms-rpt-table-card {
          background: #ffffff;
          border-radius: 10px;
          border: 2px solid #3d6ba6;
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.05);
          overflow: hidden;
        }
        .tms-rpt-summary-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          padding: 10px 16px;
          background: #f1f5f9;
          border-bottom: 1px solid #cbd5e1;
          font-size: 13px;
          color: #1e3a5f;
        }
        .tms-rpt-table-scroll {
          width: 100%;
          max-height: 62vh;
          overflow: auto;
        }
        .tms-rpt-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .tms-rpt-table thead th {
          position: sticky;
          top: 0;
          z-index: 10;
          background: #3d6ba6;
          color: #ffffff;
          padding: 10px 12px;
          font-weight: 600;
          white-space: nowrap;
          border-right: 1px solid rgba(255, 255, 255, 0.16);
        }
        .tms-rpt-table tbody td {
          padding: 9px 12px;
          border-bottom: 1px solid #e4ecf5;
          border-right: 1px solid #eef4fb;
          color: #1f2937;
          vertical-align: middle;
        }
        .tms-rpt-table tbody tr {
          background: #f8fbff;
        }
        .tms-rpt-table tbody tr:nth-child(even) {
          background: #edf4fb;
        }
        .tms-rpt-table tbody tr:hover {
          background: #d7e7f9;
          transition: background 0.15s ease;
        }
        .tms-rpt-empty-cell {
          text-align: center !important;
          padding: 36px 16px !important;
          color: #64748b !important;
          font-weight: 600;
        }
        .tms-rpt-inline-loader {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #2b4e72;
        }
        .tms-rpt-inline-spinner {
          width: 22px;
          height: 22px;
          border: 3px solid #cbd5e1;
          border-top-color: #3d6ba6;
          border-radius: 50%;
          animation: tmsRptSpin 0.8s linear infinite;
        }
        .tms-rpt-pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          padding: 14px 18px;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
        }
        .tms-rpt-page-meta {
          font-size: 13.5px;
          color: #475569;
          font-weight: 500;
        }
        .tms-rpt-page-controls {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }
        .tms-rpt-pagesize-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #64748b;
          font-weight: 600;
        }
        .tms-rpt-pagesize-wrap select {
          padding: 6px 10px;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #334155;
          font-weight: 600;
          cursor: pointer;
          outline: none;
        }
        .tms-rpt-page-nav {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .tms-rpt-page-indicator {
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          margin-right: 4px;
        }
        .tms-rpt-page-btn {
          background: #e4ecf5;
          border: 1px solid #c3d6ec;
          padding: 6px 11px;
          border-radius: 6px;
          cursor: pointer;
          color: #2b4e72;
          font-size: 13px;
          font-weight: 600;
          transition: background 0.15s ease;
        }
        .tms-rpt-page-btn:hover:not(:disabled) {
          background: #a7c6ed;
        }
        .tms-rpt-page-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}

// src/pages/TMS/Reports/Components/ReportLayout.jsx
import React, { useState } from "react";
import Header from "../../layout/header";
import Footer from "../../layout/footer";
import LeftNav from "../../layout/tms_LeftNav";

export default function ReportLayout({
  title,
  subtitle = "",
  headerActions = null,
  isInitializing = false,
  initMessage = "Loading report configuration and filters...",
  blockingError = null,
  onRelogin,
  children,
}) {
  const [navCollapsed, setNavCollapsed] = useState(false);

  return (
    <div className="app-shell">
      <Header />
      <div className="tms-rpt-content-area">
        <LeftNav
          collapsed={navCollapsed}
          onToggle={() => setNavCollapsed((v) => !v)}
        />
        <div className="tms-rpt-main-area">
          <main style={{ padding: 18, minHeight: "100vh" }}>
            {isInitializing ? (
              <div className="tms-rpt-init-loader">
                <div className="tms-rpt-init-spinner" />
                <p className="tms-rpt-init-text">{initMessage}</p>
              </div>
            ) : (
              <div style={{ width: "100%", margin: "6px 0" }}>
                {/* Page Header Bar */}
                <div className="tms-rpt-header-bar">
                  <div>
                    <h2 className="tms-rpt-title">{title}</h2>
                    {subtitle && <p className="tms-rpt-subtitle">{subtitle}</p>}
                  </div>
                  {headerActions && (
                    <div className="tms-rpt-header-actions">
                      {headerActions}
                    </div>
                  )}
                </div>

                {children}
              </div>
            )}
          </main>
          <Footer />
        </div>
      </div>

      {/* Blocking Error Modal (Reload vs Re-login) */}
      {blockingError && (
        <div
          role="presentation"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 20000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(7px)",
            WebkitBackdropFilter: "blur(7px)",
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="tms-rpt-blocking-error-title"
            style={{
              width: "100%",
              maxWidth: 440,
              padding: 24,
              borderRadius: 12,
              background: "#fff",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
              textAlign: "center",
            }}
          >
            <h2
              id="tms-rpt-blocking-error-title"
              style={{ margin: "0 0 10px", color: "#b91c1c" }}
            >
              {blockingError.title}
            </h2>
            <p
              style={{
                margin: "0 0 20px",
                color: "#475569",
                lineHeight: 1.5,
                fontSize: 14,
              }}
            >
              {blockingError.message}
            </p>
            {blockingError.action === "relogin" ? (
              <button
                type="button"
                onClick={onRelogin}
                style={{
                  border: 0,
                  borderRadius: 8,
                  padding: "10px 22px",
                  background: "#EB5B00",
                  color: "#fff",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Re-login
              </button>
            ) : (
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  border: 0,
                  borderRadius: 8,
                  padding: "10px 22px",
                  background: "#2563eb",
                  color: "#fff",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Reload Page
              </button>
            )}
          </div>
        </div>
      )}

      <style>{`
        .tms-rpt-content-area {
          display: flex;
          flex: 1;
          width: 100%;
        }
        .tms-rpt-main-area {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
          background-color: #f8fafc;
        }
        .tms-rpt-init-loader {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 62vh;
          gap: 14px;
        }
        .tms-rpt-init-spinner {
          width: 44px;
          height: 44px;
          border: 4px solid #cbd5e1;
          border-top-color: #3d6ba6;
          border-radius: 50%;
          animation: tmsRptSpin 0.85s linear infinite;
        }
        .tms-rpt-init-text {
          margin: 0;
          font-size: 15px;
          font-weight: 600;
          color: #2b4e72;
        }
        @keyframes tmsRptSpin {
          to { transform: rotate(360deg); }
        }
        .tms-rpt-header-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 14px;
          border-bottom: 2px solid #a7c6ed;
          padding-bottom: 10px;
        }
        .tms-rpt-title {
          margin: 0;
          color: #2b4e72;
          font-size: 21px;
          font-weight: 700;
        }
        .tms-rpt-subtitle {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 13px;
          font-weight: 500;
        }
        .tms-rpt-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
      `}</style>
    </div>
  );
}

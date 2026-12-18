// src\pages\EPSMS\Dashboard\layout\Sidebar.jsx
import React, { useEffect, useState } from "react";

const Sidebar = ({
  activeMenu,
  setActiveMenu,
  isCollapsed,
  onToggleSidebar,
}) => {
  const menuItems = [
    "Home Dashboard",
    "Mapped CRP List",
    "Login Status",
    "CRP Performance",
    "Form Beneficiaries",
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item);
  };

  return (
    <div
      style={{
        width: isCollapsed ? "72px" : "250px",
        minWidth: isCollapsed ? "72px" : "250px",
        height: "100%",
        backgroundColor: "#ffffff",
        color: "#0f172a",
        padding: isCollapsed ? "16px 8px" : "18px 16px",
        boxSizing: "border-box",
        zIndex: "1001",
        overflowY: "auto",
        transition: "width 0.25s ease, min-width 0.25s ease",
        boxShadow: "2px 0 12px rgba(15, 23, 42, 0.08)",
        flexShrink: 0,
        alignSelf: "stretch",
      }}
    >
      <div style={{ marginBottom: "20px" }}>
        <button
          type="button"
          onClick={onToggleSidebar}
          style={{
            width: "100%",
            height: "42px",
            borderRadius: "10px",
            border: "1px solid #fde68a",
            background: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
            color: "#fff",
            cursor: "pointer",
            fontSize: "15px",
            fontWeight: "700",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexShrink: 0,
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
            boxShadow: "0 4px 10px rgba(245, 158, 11, 0.22)",
          }}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow =
              "0 6px 14px rgba(245, 158, 11, 0.3)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow =
              "0 4px 10px rgba(245, 158, 11, 0.22)";
          }}
        >
          {isCollapsed ? "☰ " : "← Close Sidebar"}
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {menuItems.map((item) => {
          const isActive = activeMenu === item;
          const icon =
            item === "Home Dashboard"
              ? "🏠"
              : item === "Login Status"
                ? "🔐"
                : item === "CRP Performance"
                  ? "📈"
                  : item === "Form Beneficiaries"
                    ? "👥"
                    : "📋";

          return (
            <React.Fragment key={item}>
              {/* Main Menu Button */}
              <button
                type="button"
                onClick={() => handleMenuClick(item)}
                style={{
                  textAlign: "left",
                  width: "100%",
                  padding: "12px 14px",
                  cursor: "pointer",
                  borderRadius: "10px",
                  background: isActive
                    ? "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)"
                    : "#fff7ed",
                  color: isActive ? "#fff" : "#9a2c00",
                  border: isActive ? "1px solid #f59e0b" : "1px solid #fde68a",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transition: "all 0.2s ease",
                  fontWeight: 700,
                  boxShadow: isActive
                    ? "0 4px 10px rgba(245, 158, 11, 0.25)"
                    : "none",
                }}
                title={item}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background =
                    "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)";
                  e.currentTarget.style.color = "#fff";
                  e.currentTarget.style.transform = "translateX(2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = isActive
                    ? "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)"
                    : "#fff7ed";
                  e.currentTarget.style.color = isActive ? "#fff" : "#9a2c00";
                  e.currentTarget.style.transform = "translateX(0)";
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <span>{icon}</span>
                  {!isCollapsed && <span>{item}</span>}
                </div>
              </button>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;

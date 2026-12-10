// src\pages\TMS\layout\TMSDashHeader.jsx
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartColumn, faUserCircle } from "@fortawesome/free-solid-svg-icons";
import HeaderBg from "../../../assets/Rural-Women-Entrepreneurs.jpeg";

export default function TMSDashHeader({
  partnerName = "Training Partner Dashboard",
  username = "User",
  financialYear,
  setFinancialYear,
  loading,
  theme = "tms",
}) {
  const overlayThemes = {
    tms: "linear-gradient(135deg, #002174, #0092e194)",
    home: "linear-gradient(135deg, #632f05, rgba(249,115,22,.60))",
    ldms: "linear-gradient(135deg, #4A0410, rgba(220,38,38,.60))",
    epsms: "linear-gradient(135deg, #14532D, rgba(22,163,74,.60))",
  };

  const overlayBackground = overlayThemes[theme] || overlayThemes.tms;

  const waveThemes = {
    tms: ["rgba(37,99,235,.25)", "rgba(59,130,246,.45)"],
    home: ["rgba(249,115,22,.25)", "rgba(251,146,60,.45)"],
    ldms: ["rgba(185,28,28,.25)", "rgba(239,68,68,.45)"],
    epsms: ["rgba(22,163,74,.25)", "rgba(34,197,94,.45)"],
  };

  const waveColors = waveThemes[theme] || waveThemes.tms;

  return (
    <div
      className="dashboard-header-wrapper"
      style={{ backgroundImage: `url(${HeaderBg})` }}
    >
      <div
        className="header-overlay"
        style={{ background: overlayBackground }}
      />

      <div className="header-content">
        <div className="user-info-top">
          <FontAwesomeIcon icon={faUserCircle} />
          <span>Welcome, {username}</span>
        </div>

        <h1>
          <FontAwesomeIcon icon={faChartColumn} />
          {loading ? "Loading Dashboard..." : partnerName}
        </h1>

        <div className="partner-sub-heading">
          Executive Performance Dashboard
        </div>

        <div className="fy-controls">
          <label htmlFor="fy-select" className="fy-label">
            Financial Year:
          </label>

          <select
            id="fy-select"
            className="fy-select"
            value={financialYear}
            onChange={(e) => setFinancialYear(e.target.value)}
          >
            <option value="2025-26">2025-26</option>
            <option value="2026-27">2026-27</option>
          </select>
        </div>
      </div>

      <div className="ondebox">
        <svg
          className="onde"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 24 150 28"
          preserveAspectRatio="none"
        >
          <defs>
            <path
              id="onda"
              d="M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18 v44h-352Z"
            />
          </defs>

          <g className="parallaxonde">
            <use href="#onda" x="48" y="0" fill={waveColors[0]} />
            <use href="#onda" x="48" y="3" fill={waveColors[1]} />
            <use href="#onda" x="48" y="5" fill="rgba(255, 255, 255, 0.6)" />
            <use href="#onda" x="48" y="7" fill="#ffffff" />
          </g>
        </svg>
      </div>

      <style>{`
        .dashboard-header-wrapper,
        .dashboard-header-wrapper * {
          box-sizing: border-box;
        }

        .dashboard-header-wrapper {
          position: relative;
          width: 100%;
          min-height: 290px;
          background-size: cover;
          background-position: center 25%;
          background-repeat: no-repeat;
          overflow: hidden;
          color: #ffffff;
          margin-bottom: 15px;
        }

        .header-overlay {
          position: absolute;
          inset: 0;
          z-index: 1;
        }

        .header-content {
          position: relative;
          z-index: 2;
          min-height: 290px;
          padding: 65px 30px 100px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .user-info-top {
          position: absolute;
          top: 24px;
          right: 32px;
          max-width: calc(100% - 64px);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 15px;
          font-weight: 500;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(8px);
          padding: 8px 16px;
          border-radius: 20px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          overflow-wrap: anywhere;
        }

        .header-content h1 {
          width: 100%;
          font-size: 36px;
          font-weight: 800;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 14px;
          margin: 0;
          letter-spacing: 0.5px;
          line-height: 1.25;
          overflow-wrap: anywhere;
          text-shadow:
            0 4px 12px rgba(0, 0, 0, 0.3),
            0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .partner-sub-heading {
          font-size: 16px;
          font-weight: 500;
          color: #bfdbfe;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-top: 8px;
          margin-bottom: 24px;
          line-height: 1.5;
          text-align: center;
        }

        .fy-controls {
          max-width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          background: rgba(255, 255, 255, 0.95);
          padding: 8px 16px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.5);
          color: #1e293b;
        }

        .fy-label {
          font-weight: 700;
          font-size: 14px;
          color: #334155;
          white-space: nowrap;
        }

        .fy-select {
          max-width: 100%;
          padding: 6px 12px;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          background: #f8fafc;
          cursor: pointer;
        }

        .fy-select:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
        }

        .header-content h1 svg {
          flex-shrink: 0;
          filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3));
        }

        .ondebox {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          line-height: 0;
          z-index: 2;
        }

        .onde {
          display: block;
          width: 100%;
          height: 90px;
          min-height: 60px;
          max-height: 120px;
        }

        .parallaxonde > use {
          animation: move-forever 25s cubic-bezier(.55,.5,.45,.5) infinite;
        }

        .parallaxonde > use:nth-child(1) {
          animation-delay: -2s;
          animation-duration: 7s;
        }

        .parallaxonde > use:nth-child(2) {
          animation-delay: -3s;
          animation-duration: 10s;
        }

        .parallaxonde > use:nth-child(3) {
          animation-delay: -4s;
          animation-duration: 13s;
        }

        .parallaxonde > use:nth-child(4) {
          animation-delay: -5s;
          animation-duration: 20s;
        }

        @keyframes move-forever {
          0% {
            transform: translate3d(-90px, 0, 0);
          }
          100% {
            transform: translate3d(85px, 0, 0);
          }
        }

        /* Large desktops: 1400px and above */
        @media (min-width: 1400px) {
          .dashboard-header-wrapper {
            min-height: 320px;
          }

          .header-content {
            min-height: 320px;
            padding: 70px 50px 110px;
          }

          .header-content h1 {
            font-size: 42px;
            gap: 18px;
          }

          .partner-sub-heading {
            font-size: 18px;
            margin-top: 12px;
            margin-bottom: 28px;
          }

          .user-info-top {
            top: 28px;
            right: 42px;
            font-size: 16px;
            padding: 10px 20px;
          }

          .fy-controls {
            padding: 10px 20px;
            gap: 14px;
          }

          .onde {
            height: 105px;
          }
        }

        /* Standard desktop and small laptop */
        @media (max-width: 1200px) {
          .dashboard-header-wrapper {
            min-height: 280px;
          }

          .header-content {
            min-height: 280px;
            padding: 65px 25px 95px;
          }

          .header-content h1 {
            font-size: 32px;
          }

          .partner-sub-heading {
            font-size: 15px;
          }

          .onde {
            height: 80px;
          }
        }

        /* Tablets and smaller laptops */
        @media (max-width: 1024px) {
          .dashboard-header-wrapper {
            min-height: 270px;
          }

          .header-content {
            min-height: 270px;
            padding: 65px 22px 85px;
          }

          .header-content h1 {
            font-size: 29px;
            gap: 12px;
          }

          .user-info-top {
            top: 16px;
            right: 20px;
            font-size: 14px;
            padding: 7px 13px;
          }

          .partner-sub-heading {
            font-size: 14px;
            margin-bottom: 20px;
          }

          .onde {
            height: 70px;
          }
        }

        /* Tablet portrait */
        @media (max-width: 900px) {
          .dashboard-header-wrapper {
            min-height: 260px;
          }

          .header-content {
            min-height: 260px;
            padding: 65px 20px 80px;
          }

          .header-content h1 {
            font-size: 27px;
            gap: 10px;
          }

          .user-info-top {
            top: 12px;
            right: 16px;
            font-size: 13px;
            padding: 6px 12px;
          }

          .partner-sub-heading {
            font-size: 13px;
            letter-spacing: 0.06em;
            margin-top: 7px;
            margin-bottom: 18px;
          }

          .onde {
            height: 60px;
          }
        }

        /* Mobile */
        @media (max-width: 600px) {
          .dashboard-header-wrapper {
            min-height: 250px;
            background-position: center center;
          }

          .header-content {
            min-height: 250px;
            padding: 68px 15px 75px;
          }

          .user-info-top {
            top: 10px;
            right: 12px;
            max-width: calc(100% - 24px);
            font-size: 12px;
            gap: 6px;
            padding: 6px 10px;
          }

          .header-content h1 {
            flex-direction: column;
            font-size: 23px;
            line-height: 1.3;
            gap: 7px;
          }

          .header-content h1 svg {
            font-size: 24px;
          }

          .partner-sub-heading {
            font-size: 11px;
            letter-spacing: 0.05em;
            margin-top: 7px;
            margin-bottom: 15px;
          }

          .fy-controls {
            gap: 8px;
            padding: 7px 11px;
          }

          .fy-label {
            font-size: 12px;
          }

          .fy-select {
            padding: 5px 8px;
            font-size: 12px;
          }

          .onde {
            height: 48px;
            min-height: 40px;
          }
        }

        /* Small mobile */
        @media (max-width: 400px) {
          .dashboard-header-wrapper {
            min-height: 235px;
          }

          .header-content {
            min-height: 235px;
            padding: 65px 10px 68px;
          }

          .user-info-top {
            top: 8px;
            right: 10px;
            font-size: 11px;
            padding: 5px 9px;
            gap: 5px;
          }

          .header-content h1 {
            font-size: 20px;
            gap: 6px;
          }

          .header-content h1 svg {
            font-size: 21px;
          }

          .partner-sub-heading {
            font-size: 10px;
            letter-spacing: 0.035em;
            margin-top: 6px;
            margin-bottom: 12px;
          }

          .fy-controls {
            gap: 6px;
            padding: 6px 9px;
          }

          .fy-label {
            font-size: 11px;
          }

          .fy-select {
            padding: 5px 6px;
            font-size: 11px;
          }

          .onde {
            height: 40px;
            min-height: 35px;
          }
        }
      `}</style>
    </div>
  );
}

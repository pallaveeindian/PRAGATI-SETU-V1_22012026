// src\pages\TMS\layout\AdminUPMap.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import UPMapSVG from "../Maps/UP Map/UPMap";
import { FaTrophy } from "react-icons/fa";

export default function AdminUPMap({
  data = [],
  activeDistrictId,
  onDistrictSelect,
}) {
  const [hoveredDistrictId, setHoveredDistrictId] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isMapHovering, setIsMapHovering] = useState(false);

  const mapContainerRef = useRef(null);
  const tableContainerRef = useRef(null);
  const rowRefs = useRef({});

  // Auto-scroll table when hovering over the map
  useEffect(() => {
    if (!isMapHovering || !hoveredDistrictId) return;

    const row = rowRefs.current[hoveredDistrictId];
    const container = tableContainerRef.current;

    if (!row || !container) return;

    const rowTop = row.offsetTop;
    const rowHeight = row.offsetHeight;
    const containerHeight = container.clientHeight;
    const targetScroll = rowTop - containerHeight / 2 + rowHeight / 2;

    container.scrollTo({
      top: targetScroll,
      behavior: "smooth",
    });
  }, [hoveredDistrictId, isMapHovering]);

  // Sort data by onboarded count
  const sortedData = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];

    return [...data].sort((a, b) => (b.onboarded || 0) - (a.onboarded || 0));
  }, [data]);

  // Tooltip data
  const tooltipData = useMemo(() => {
    if (!hoveredDistrictId || !sortedData) return null;

    return (
      sortedData.find((d) => Number(d.district_id) === hoveredDistrictId) || {
        district_id: hoveredDistrictId,
        district_name: "Unknown District",
        target: 0,
        onboarded: 0,
        enrolled: 0,
        achieved: 0,
      }
    );
  }, [hoveredDistrictId, sortedData]);

  // Top 3 trophies
  const renderTrophy = (index) => {
    if (index === 0) {
      return <FaTrophy color="#fbbf24" title="1st Place" />;
    }

    if (index === 1) {
      return <FaTrophy color="#94a3b8" title="2nd Place" />;
    }

    if (index === 2) {
      return <FaTrophy color="#b45309" title="3rd Place" />;
    }

    return null;
  };

  return (
    <div className="admin-upmap-wrapper">
      {/* MAP SECTION */}
      <div
        className="admin-map-section"
        ref={mapContainerRef}
        onMouseMove={(e) => {
          const rect = mapContainerRef.current?.getBoundingClientRect();

          if (!rect) return;

          setMousePos({
            x: e.clientX - rect.left + 15,
            y: e.clientY - rect.top + 15,
          });
        }}
      >
        <UPMapSVG
          onHover={(mapData) => {
            setIsMapHovering(!!mapData);
            setHoveredDistrictId(mapData ? Number(mapData.id) : null);
          }}
          onDistrictSelect={(id) => {
            if (id && onDistrictSelect) {
              onDistrictSelect(
                activeDistrictId === Number(id) ? null : Number(id),
              );
            }
          }}
        />

        {/* CUSTOM TOOLTIP */}
        {tooltipData && hoveredDistrictId && (
          <div
            className="admin-map-tooltip"
            style={{
              left: mousePos.x,
              top: mousePos.y,
            }}
          >
            <div className="tt-header">
              {tooltipData.district_name || "District"}
            </div>

            <div className="tt-body">
              <div className="tt-row">
                <span>Total Target:</span>
                <strong style={{ color: "#0f172a" }}>
                  {tooltipData.target || 0}
                </strong>
              </div>

              <div className="tt-row">
                <span>Onboarded:</span>
                <strong style={{ color: "#3b82f6" }}>
                  {tooltipData.onboarded || 0}
                </strong>
              </div>

              <div className="tt-row">
                <span>Enrolled (Active):</span>
                <strong style={{ color: "#f59e0b" }}>
                  {tooltipData.enrolled || 0}
                </strong>
              </div>

              <div className="tt-row">
                <span>Achieved (Trained):</span>
                <strong style={{ color: "#16a34a" }}>
                  {tooltipData.achieved || 0}
                </strong>
              </div>
            </div>

            <div className="tt-footer">Click to view Block-wise data</div>
          </div>
        )}
      </div>

      {/* TABLE SECTION */}
      <div className="admin-map-table-section" ref={tableContainerRef}>
        <table>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>#</th>
              <th style={{ width: "30%" }}>District</th>
              <th className="num-col">Target</th>
              <th className="num-col">Onboarded</th>
              <th className="num-col">Enrolled</th>
              <th className="num-col">Achieved</th>
            </tr>
          </thead>

          <tbody>
            {sortedData.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: "center",
                    padding: "40px",
                    color: "#64748b",
                  }}
                >
                  No district metrics available.
                </td>
              </tr>
            ) : (
              sortedData.map((d, i) => {
                const isHovered = hoveredDistrictId === Number(d.district_id);

                const isSelected = activeDistrictId === Number(d.district_id);

                const isTop3 = i < 3 && (d.onboarded || 0) > 0;

                return (
                  <tr
                    key={d.district_id}
                    ref={(el) => {
                      rowRefs.current[d.district_id] = el;
                    }}
                    className={`clickable-row ${
                      isHovered ? "hovered-row" : ""
                    } ${isSelected ? "selected-row" : ""} ${
                      isTop3 ? "top-3-row" : ""
                    }`}
                    onMouseEnter={() =>
                      setHoveredDistrictId(Number(d.district_id))
                    }
                    onMouseLeave={() => setHoveredDistrictId(null)}
                    onClick={() =>
                      onDistrictSelect?.(
                        isSelected ? null : Number(d.district_id),
                      )
                    }
                  >
                    <td
                      style={{
                        fontWeight: 800,
                        color: "#475569",
                      }}
                    >
                      {i + 1}
                    </td>

                    <td>
                      <div
                        className="district-name-cell"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          fontWeight: 700,
                          color: isSelected ? "#1d4ed8" : "#0f172a",
                        }}
                      >
                        {d.district_name}
                        {isTop3 && renderTrophy(i)}
                      </div>
                    </td>

                    <td
                      className="num-col font-bold"
                      style={{ color: "#64748b" }}
                    >
                      {d.target || 0}
                    </td>

                    <td
                      className="num-col font-bold"
                      style={{ color: "#2563eb" }}
                    >
                      {d.onboarded || 0}
                    </td>

                    <td
                      className="num-col font-bold"
                      style={{ color: "#d97706" }}
                    >
                      {d.enrolled || 0}
                    </td>

                    <td
                      className="num-col font-bold"
                      style={{ color: "#16a34a" }}
                    >
                      {d.achieved || 0}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* RESPONSIVE STYLES */}
      <style>{`
        * {
          box-sizing: border-box;
        }

        .admin-upmap-wrapper {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 20px;
          height: 550px;
          width: 100%;
          min-width: 0;
        }

        /* MAP */
        .admin-map-section {
          position: relative;
          min-width: 0;
          min-height: 0;
          background: linear-gradient(
            to bottom,
            #fff 0%,
            #fff 35%,
            #496D9C 90%,
            #496D9C 100%
          );
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: inset 0 0 20px rgba(0,0,0,0.02);
        }

        .admin-map-section > svg {
          width: 100%;
          height: 100%;
          max-width: 100%;
          max-height: 100%;
          display: block;
        }

        .admin-map-section svg path {
          transition: fill 0.2s, stroke 0.2s;
        }

        .admin-map-section svg path:hover {
          fill: #3b82f6 !important;
          stroke: #1e3a8a !important;
          stroke-width: 1.5px;
          cursor: pointer !important;
        }

        .admin-map-section:hover {
          border-color: #93c5fd;
        }

        /* TOOLTIP */
        .admin-map-tooltip {
          position: absolute;
          background: #ffffff;
          border: 1px solid #bae6fd;
          border-radius: 8px;
          box-shadow: 0 10px 25px -5px rgba(37, 99, 235, 0.2);
          pointer-events: none;
          z-index: 50;
          min-width: 220px;
          max-width: min(260px, calc(100% - 20px));
          overflow: hidden;
        }

        .tt-header {
          background: #eff6ff;
          color: #1e3a8a;
          padding: 10px 14px;
          font-weight: 800;
          font-size: 14px;
          text-transform: uppercase;
          border-bottom: 1px solid #bfdbfe;
        }

        .tt-body {
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .tt-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 13px;
          color: #475569;
          font-weight: 500;
        }

        .tt-row strong {
          font-size: 14px;
        }

        .tt-footer {
          background: #dcfce7;
          color: #166534;
          font-size: 10px;
          font-weight: 700;
          text-align: center;
          padding: 6px;
          text-transform: uppercase;
          border-top: 1px solid #bbf7d0;
        }

        /* TABLE */
        .admin-map-table-section {
          min-width: 0;
          min-height: 0;
          background: #ffffff;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          overflow: auto;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
        }

        .admin-map-table-section table {
          width: 100%;
          min-width: 580px;
          border-collapse: collapse;
          font-size: 13px;
        }

        .admin-map-table-section th {
          position: sticky;
          top: 0;
          background: #1e3a8a;
          color: #ffffff;
          padding: 14px 16px;
          text-align: left;
          font-weight: 600;
          z-index: 10;
          text-transform: uppercase;
          font-size: 11px;
          letter-spacing: 0.5px;
          white-space: nowrap;
        }

        .admin-map-table-section td {
          padding: 12px 16px;
          border-bottom: 1px solid #f1f5f9;
          color: #334155;
        }

        .num-col {
          text-align: right !important;
          white-space: nowrap;
        }

        .font-bold {
          font-weight: 800;
        }

        /* INTERACTIVE ROWS */
        .clickable-row {
          transition: background-color 0.2s ease;
          cursor: pointer;
        }

        .clickable-row:hover,
        .hovered-row {
          background: #f8fafc;
        }

        .selected-row {
          background: #eff6ff !important;
          border-left: 4px solid #2563eb;
        }

        /* TOP 3 */
        .top-3-row {
          background: #fdfaf0;
        }

        .top-3-row:hover,
        .top-3-row.hovered-row {
          background: #fef3c7;
        }

        /* LARGE DESKTOP: 1400px and above */
        @media (min-width: 1400px) {
          .admin-upmap-wrapper {
            grid-template-columns: 1.2fr 1fr;
            gap: 24px;
            height: 600px;
          }

          .admin-map-section {
            min-height: 580px;
          }

          .admin-map-table-section th {
            padding: 16px 18px;
            font-size: 12px;
          }

          .admin-map-table-section td {
            padding: 14px 18px;
            font-size: 14px;
          }
        }

        /* LAPTOP: 1200px */
        @media (max-width: 1200px) {
          .admin-upmap-wrapper {
            grid-template-columns: 1.05fr 1fr;
            gap: 14px;
            height: 520px;
          }

          .admin-map-table-section th {
            padding: 12px 10px;
            font-size: 10px;
          }

          .admin-map-table-section td {
            padding: 11px 10px;
          }
        }

        /* TABLET / SMALL LAPTOP: 1024px */
        @media (max-width: 1024px) {
          .admin-upmap-wrapper {
            grid-template-columns: 1fr;
            height: auto;
            gap: 18px;
          }

          .admin-map-section {
            width: 100%;
            height: 460px;
            min-height: 0;
          }

          .admin-map-table-section {
            width: 100%;
            max-height: 460px;
          }

          .admin-map-table-section table {
            min-width: 600px;
          }
        }

        /* TABLET: 900px */
        @media (max-width: 900px) {
          .admin-upmap-wrapper {
            gap: 15px;
          }

          .admin-map-section {
            height: 420px;
          }

          .admin-map-table-section {
            max-height: 420px;
          }

          .admin-map-table-section th {
            padding: 12px 10px;
            font-size: 10px;
          }

          .admin-map-table-section td {
            padding: 11px 10px;
            font-size: 12px;
          }

          .admin-map-tooltip {
            min-width: 190px;
          }
        }

        /* MOBILE: 600px */
        @media (max-width: 600px) {
          .admin-upmap-wrapper {
            grid-template-columns: minmax(0, 1fr);
            gap: 12px;
            height: auto;
            width: 100%;
          }

          .admin-map-section {
            height: 340px;
            min-height: 340px;
            border-radius: 10px;
          }

          .admin-map-section > svg {
            width: 100%;
            height: 100%;
          }

          .admin-map-table-section {
            max-height: 380px;
            border-radius: 10px;
            overflow: auto;
          }

          .admin-map-table-section table {
            min-width: 570px;
            font-size: 11px;
          }

          .admin-map-table-section th {
            padding: 11px 9px;
            font-size: 9px;
          }

          .admin-map-table-section td {
            padding: 10px 9px;
            font-size: 11px;
          }

          .district-name-cell {
            gap: 5px !important;
          }

          .admin-map-tooltip {
            min-width: 175px;
            max-width: 210px;
          }

          .tt-header {
            padding: 8px 10px;
            font-size: 12px;
          }

          .tt-body {
            padding: 9px 10px;
            gap: 6px;
          }

          .tt-row {
            font-size: 11px;
          }

          .tt-row strong {
            font-size: 12px;
          }

          .tt-footer {
            font-size: 9px;
          }
        }

        /* SMALL MOBILE: 400px */
        @media (max-width: 400px) {
          .admin-upmap-wrapper {
            gap: 10px;
          }

          .admin-map-section {
            height: 290px;
            min-height: 290px;
            border-radius: 8px;
          }

          .admin-map-table-section {
            max-height: 340px;
            border-radius: 8px;
          }

          .admin-map-table-section table {
            min-width: 550px;
          }

          .admin-map-table-section th {
            padding: 9px 7px;
            font-size: 9px;
            letter-spacing: 0.2px;
          }

          .admin-map-table-section td {
            padding: 9px 7px;
            font-size: 10px;
          }

          .admin-map-tooltip {
            min-width: 160px;
            max-width: 185px;
          }

          .tt-header {
            padding: 7px 9px;
            font-size: 11px;
          }

          .tt-body {
            padding: 8px 9px;
            gap: 5px;
          }

          .tt-row {
            font-size: 10px;
          }

          .tt-row strong {
            font-size: 11px;
          }

          .tt-footer {
            font-size: 8px;
            padding: 5px;
          }
        }
      `}</style>
    </div>
  );
}

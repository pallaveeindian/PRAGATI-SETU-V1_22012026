// src\pages\TMS\BatchCreator\TraineesDisplayTable.jsx
import React, { useMemo, useState, useEffect, useCallback } from "react";
import ParticipantTableFilters from "./ParticipantsTableFilter"; // Restored original import name
import SeqPlanCheck, { checkParticipantSeqEligibility } from "./SeqPlanCheck";
import { TMS_API } from "../../../api/axios";
import LokOSFetcher from "../LokOSFetcher";

const ParticipantTable = ({
  filters = {},
  handleChange = () => {},
  onSelectionChange,
  batchId,
  resumeSelectedIds = [],
  onTraineesLoaded,
  isResumeMode,
  engagedParticipants = [], // SURGICAL ADDITION
}) => {
  const [traineesData, setTraineesData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedRow, setSelectedRow] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [seqCheckMap, setSeqCheckMap] = useState({});

  // API Call Engine: ट्रिगर होने पर ही कॉल होगा
  const fetchTraineesFromAPI = useCallback(async () => {
    if (
      !filters.financialYear ||
      !filters.trainingPlan ||
      !filters.participantType
    ) {
      alert(
        "Please ensure Financial Year, Training Plan, and Participant Type are selected.",
      );
      return;
    }

    setIsLoading(true);
    try {
      const params = {
        financial_year: filters.financialYear,
        training_plan_id: filters.trainingPlan,
        participant_type: filters.participantType.toLowerCase(),
      };

      if (batchId) {
        params.batch_id = batchId;
      }

      // 1. Deep Location Filtering (Block + Panchayat + Village)
      if (Array.isArray(filters.block)) {
        const blockIds = filters.block.filter(Boolean);
        if (blockIds.length) params.block_id = blockIds.join(",");
      } else if (filters.block) {
        params.block_id = filters.block;
      }
      if (filters.panchayat) {
        params.panchayat_id = filters.panchayat;
      }
      if (filters.village) {
        params.village_id = filters.village;
      }

      // 2. Gender Mapping
      if (filters.gender) {
        params.gender = filters.gender.toUpperCase(); // FEMALE, MALE etc.
      }

      // 3. Age Range Breakdown (from_age & to_age)
      if (filters.ageRange) {
        if (filters.ageRange === "18-35") {
          params.from_age = 18;
          params.to_age = 35;
        } else if (filters.ageRange === "36-50") {
          params.from_age = 36;
          params.to_age = 50;
        } else if (filters.ageRange === "50+") {
          params.from_age = 51;
          params.to_age = 100;
        }
      }

      // 4. Search Bar Mapping (Member Code / SHG Code)
      if (filters.searchValue) {
        params.search = filters.searchValue;
      }

      // 5. PLD, Social Category, and Religion
      if (filters.pldStatus) {
        params.pld_status = filters.pldStatus.toUpperCase(); // YES / NO
      }
      if (filters.socialCategory) {
        params.social_category = filters.socialCategory;
      }
      if (filters.religion) {
        params.religion = filters.religion;
      }

      const response = await TMS_API.batchCreator.trainees(params);

      let traineesResp = [];

      if (response?.data?.results) {
        traineesResp = response.data.results;
      } else if (Array.isArray(response?.data)) {
        traineesResp = response.data;
      }

      setTraineesData(traineesResp);

      // SURGICAL FIX: Auto-lock the block_id when a search yields results
      if (filters.searchValue && traineesResp.length > 0) {
        const firstTrainee = traineesResp[0];
        const rawBlock =
          firstTrainee?.block_id ||
          firstTrainee?.blockId ||
          firstTrainee?.block ||
          firstTrainee?.block_code;

        const fetchedBlockId =
          rawBlock && typeof rawBlock === "object"
            ? rawBlock.id || rawBlock.block_id
            : rawBlock;

        if (fetchedBlockId) {
          const blockToSet = String(fetchedBlockId);
          const isCombined = filters.batchType === "Combined";
          const currentBlock = Array.isArray(filters.block)
            ? String(filters.block[0] || "")
            : String(filters.block || "");

          // Only trigger state update if the block actually needs to change to avoid infinite loops
          if (currentBlock !== blockToSet) {
            handleChange("block", isCombined ? [blockToSet] : blockToSet);
          }
        }
      }

      // Parent ko response bhej do (Resume mode ke liye)
      if (typeof onTraineesLoaded === "function") {
        onTraineesLoaded(traineesResp);
      }
    } catch (err) {
      console.error("Error fetching eligible trainees:", err);
      setTraineesData([]);
    } finally {
      setIsLoading(false);
    }
  }, [filters, batchId, onTraineesLoaded]);

  // Initial Load Security Check
  useEffect(() => {
    if (
      filters.financialYear &&
      filters.trainingPlan &&
      filters.participantType
    ) {
      fetchTraineesFromAPI();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.block]);

  // Dropdown Lists Extraction
  const genders = useMemo(
    () => [
      ...new Set(traineesData.map((i) => i.gender || i.sex).filter(Boolean)),
    ],
    [traineesData],
  );
  const designations = useMemo(
    () => [...new Set(traineesData.map((i) => i.designation).filter(Boolean))],
    [traineesData],
  );
  const pldStatusList = useMemo(
    () => [
      ...new Set(
        traineesData.map((i) => i.pldStatus || i.pld_status).filter(Boolean),
      ),
    ],
    [traineesData],
  );
  const socialCategories = useMemo(
    () => [
      ...new Set(
        traineesData
          .map((i) => i.socialCategory || i.social_category)
          .filter(Boolean),
      ),
    ],
    [traineesData],
  );
  const religions = useMemo(
    () => [...new Set(traineesData.map((i) => i.religion).filter(Boolean))],
    [traineesData],
  );
  const ageRanges = ["18-35", "36-50", "50+"];

  // Selection Counters Update (passes each participant's true block_id & tr_id for Combined Batches)
  useEffect(() => {
    if (onSelectionChange) {
      const selectedObjects = selectedRows.map((id) => {
        const matched = traineesData.find((r) => Number(r.id) === Number(id));
        if (matched) {
          return {
            id: matched.id,
            block_id: matched.block || matched.block_id,
            tr_id: matched.training || matched.training_request,
          };
        }
        return id;
      });
      onSelectionChange(selectedObjects);
    }
  }, [selectedRows, traineesData, onSelectionChange]);

  // Reset Table Selection & Seq Check Badges on Layout / Plan Changes
  useEffect(() => {
    setSeqCheckMap({});
    if (!batchId) {
      setSelectedRows([]);
    }
  }, [filters.participantType, filters.block, filters.trainingPlan, batchId]);

  const visibleTrainees = useMemo(() => {
    const isTrainer = filters.participantType?.toUpperCase() === "TRAINER";
    const seen = new Set();

    return traineesData.filter((row) => {
      const identifier = isTrainer
        ? row.mobile_no || row.mobile_number
        : row.lokos_member_code;

      // Keep rows with no usable identifier; they cannot be safely deduplicated.
      if (!identifier) return true;

      const key = String(identifier).trim();

      if (seen.has(key)) return false;

      seen.add(key);
      return true;
    });
  }, [traineesData, filters.participantType]);

  const runSeqCheckForRow = useCallback(
    async (row) => {
      if (!row?.id) return { status: "error" };

      setSeqCheckMap((prev) => ({
        ...prev,
        [row.id]: { status: "loading" },
      }));

      const result = await checkParticipantSeqEligibility({
        row,
        participantType: filters.participantType,
        trainingPlanId: filters.trainingPlan,
      });

      setSeqCheckMap((prev) => ({
        ...prev,
        [row.id]: result,
      }));

      return result;
    },
    [filters.participantType, filters.trainingPlan],
  );

  const handleSelectRow = async (row) => {
    const id = row.id;

    // Unchecking is immediate
    if (selectedRows.includes(id)) {
      setSelectedRows((prev) => prev.filter((rowId) => rowId !== id));
      return;
    }

    // Prevent duplicate concurrent requests for the same row
    if (seqCheckMap[id]?.status === "loading") return;

    const result = await runSeqCheckForRow(row);
    if (result.status === "eligible") {
      setSelectedRows((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      setSelectedRows((prev) => prev.filter((rowId) => rowId !== id));
    }
  };

  const handleSelectAll = async (e) => {
    if (!e.target.checked) {
      setSelectedRows([]);
      return;
    }

    const eligibleIds = [];
    const chunkSize = 5;

    for (let i = 0; i < visibleTrainees.length; i += chunkSize) {
      const chunk = visibleTrainees.slice(i, i + chunkSize);
      const chunkResults = await Promise.all(
        chunk.map(async (row) => {
          const existing = seqCheckMap[row.id];
          if (existing?.status === "eligible") return row.id;
          if (existing?.status === "ineligible") return null;

          const res = await runSeqCheckForRow(row);
          return res.status === "eligible" ? row.id : null;
        }),
      );
      eligibleIds.push(...chunkResults.filter(Boolean));
    }

    setSelectedRows((prev) => [...new Set([...prev, ...eligibleIds])]);
  };

  useEffect(() => {
    if (!batchId) return;
    if (!traineesData.length || !resumeSelectedIds.length) return;

    setSelectedRows((prev) => {
      if (prev.length > 0) return prev;
      return resumeSelectedIds;
    });
  }, [batchId, traineesData, resumeSelectedIds]);

  // SURGICAL ADDITION: Helper to check if a row is engaged
  const getEngagementData = (row) => {
    if (!engagedParticipants || engagedParticipants.length === 0) return null;

    if (filters.participantType?.toUpperCase() === "TRAINER") {
      return engagedParticipants.find(
        (ep) => ep.mobile_no === (row.mobile_no || row.mobile),
      );
    } else if (filters.participantType?.toUpperCase() === "STAFF") {
      return engagedParticipants.find(
        (ep) => ep.employee_id === row.employee_id,
      );
    } else {
      return engagedParticipants.find(
        (ep) =>
          ep.lokos_member_code === (row.lokos_member_code || row.member_code) &&
          ep.lokos_shg_code === (row.lokos_shg_code || row.shg_code),
      );
    }
  };

  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        overflow: "hidden",
        background: "#fff",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* FILTER PANEL COMPONENT WITH ONFETCH INJECTION */}
      <ParticipantTableFilters
        filters={filters}
        handleChange={handleChange}
        onFetch={fetchTraineesFromAPI}
        isLoading={isLoading}
        genders={genders}
        designations={designations}
        pldStatus={pldStatusList}
        socialCategories={socialCategories}
        religions={religions}
        ageRanges={ageRanges}
        isResumeMode={isResumeMode}
      />

      <div
        style={{
          maxHeight: "380px",
          overflowY: "auto",
          overflowX: "auto",
          position: "relative",
        }}
      >
        {isLoading ? (
          <div
            style={{ textAlign: "center", padding: "40px", color: "#4b5563" }}
          >
            <div
              style={{
                display: "inline-block",
                width: "24px",
                height: "24px",
                border: "2px solid #e5e7eb",
                borderTopColor: "#2563eb",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                marginBottom: "8px",
              }}
            ></div>
            <p style={{ margin: 0, fontSize: "13px" }}>
              Fetching live participants from server database...
            </p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f3f4f6" }}>
                <th style={{ ...thStyle, width: "40px", textAlign: "center" }}>
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={
                      visibleTrainees.length > 0 &&
                      selectedRows.length === visibleTrainees.length
                    }
                  />
                </th>

                <th style={thStyle}>S.No</th>

                {filters.participantType?.toUpperCase() === "TRAINER" ? (
                  <>
                    <th style={thStyle}>Trainer Name</th>
                    <th style={thStyle}>Mobile Number</th>
                    <th style={thStyle}>District</th>
                  </>
                ) : (
                  <>
                    <th style={thStyle}>Name</th>
                    <th style={thStyle}>LokOS Member ID</th>
                    <th style={thStyle}>LokOS SHG ID</th>
                    <th style={thStyle}>Mobile</th>
                    <th style={thStyle}>Gender</th>
                    <th style={thStyle}>Category</th>
                    <th style={thStyle}>District</th>
                    <th style={thStyle}>Block</th>
                    <th style={thStyle}>Panchayat</th>
                    <th style={thStyle}>Village</th>
                    <th style={thStyle}>Training Request ID</th>
                  </>
                )}
              </tr>
            </thead>

            <tbody>
              {visibleTrainees.length > 0 ? (
                visibleTrainees.map((row, index) => {
                  const engagementData = getEngagementData(row);
                  const isEngaged = !!engagementData;
                  const seqState = seqCheckMap[row.id];
                  const isSeqIneligible = seqState?.status === "ineligible";
                  const isSeqLoading = seqState?.status === "loading";

                  return (
                    <tr
                      key={row.id || index}
                      style={{
                        // Highlight engaged or sequentially ineligible rows in red
                        background:
                          isEngaged || isSeqIneligible
                            ? "#fef2f2"
                            : selectedRows.includes(row.id)
                              ? "#f8fafc"
                              : "transparent",
                      }}
                    >
                      <td style={{ ...tdStyle, textAlign: "center" }}>
                        <input
                          type="checkbox"
                          checked={selectedRows.includes(row.id)}
                          disabled={isSeqLoading}
                          onChange={() => handleSelectRow(row)}
                        />
                      </td>

                      <td style={tdStyle}>{index + 1}</td>

                      {filters.participantType?.toUpperCase() === "TRAINER" ? (
                        <>
                          <td style={tdStyle}>
                            {/* Sequential Plan Eligibility Badge */}
                            <SeqPlanCheck
                              checkState={seqState}
                              participantName={row.full_name || "-"}
                              onRecheck={() => handleSelectRow(row)}
                            />
                            {/* SURGICAL ADDITION: Render Badge */}
                            {isEngaged && engagementData.batch_code && (
                              <div style={{ marginBottom: "6px" }}>
                                <span
                                  style={{
                                    fontSize: "10px",
                                    background: "#ef4444",
                                    color: "#fff",
                                    padding: "2px 6px",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    letterSpacing: "0.5px",
                                  }}
                                >
                                  BATCH: {engagementData.batch_code}
                                </span>
                              </div>
                            )}
                            {row.full_name || "-"}
                          </td>
                          <td style={tdStyle}>{row.mobile_no || "-"}</td>
                          <td style={tdStyle}>{row.district_name_en || "-"}</td>
                        </>
                      ) : (
                        <>
                          <td style={tdStyle}>
                            {/* Sequential Plan Eligibility Badge */}
                            <SeqPlanCheck
                              checkState={seqState}
                              participantName={
                                row.member_name ||
                                row.name ||
                                row.participant_name ||
                                "-"
                              }
                              onRecheck={() => handleSelectRow(row)}
                            />
                            {/* SURGICAL ADDITION: Render Badge */}
                            {isEngaged && engagementData.batch_code && (
                              <div style={{ marginBottom: "6px" }}>
                                <span
                                  style={{
                                    fontSize: "10px",
                                    background: "#ef4444",
                                    color: "#fff",
                                    padding: "2px 6px",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    letterSpacing: "0.5px",
                                  }}
                                >
                                  BATCH: {engagementData.batch_code}
                                </span>
                              </div>
                            )}
                            {row.member_name ||
                              row.name ||
                              row.participant_name ||
                              "-"}
                          </td>
                          <td
                            className="clickable-cell"
                            style={tdStyle}
                            onClick={() => {
                              setSelectedRow(row);
                              setIsModalOpen(true);
                            }}
                          >
                            <span className="profile-badge">
                              <i className="fas fa-external-link-alt"></i>
                              View LokOS Profile
                            </span>

                            <span className="member-code">
                              {row.lokos_member_code || "-"}
                            </span>
                          </td>
                          <td style={tdStyle}>{row.lokos_shg_code || "-"}</td>
                          <td style={tdStyle}>
                            {row.mobile || row.mobile_number || "-"}
                          </td>

                          <td style={tdStyle}>{row.gender || "-"}</td>

                          <td style={tdStyle}>
                            {row.social_category ||
                              row.socialCategory ||
                              row.category ||
                              "-"}
                          </td>
                          <td style={tdStyle}>
                            {row.district_name_en ||
                              row.district ||
                              row.district_name ||
                              "-"}
                          </td>
                          <td style={tdStyle}>
                            {row.block_name_en ||
                              row.block ||
                              row.block_name ||
                              "-"}
                          </td>
                          <td style={tdStyle}>
                            {row.panchayat_name_en ||
                              row.panchayat ||
                              row.panchayat_name ||
                              "-"}
                          </td>
                          <td style={tdStyle}>
                            {row.village_name_english ||
                              row.village ||
                              row.village_name ||
                              "-"}
                          </td>
                          <td style={tdStyle}>
                            {row.training || row.training_request || "-"}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={
                      filters.participantType?.toUpperCase() === "TRAINER"
                        ? 6
                        : 11
                    }
                    style={{
                      ...tdStyle,
                      textAlign: "center",
                      color: "#64748b",
                    }}
                  >
                    No Records Found. Click "Fetch Trainees" to load data.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .clickable-cell {
          cursor: pointer !important;
          position: relative;
        }

        .clickable-cell:hover {
          background-color: #f8faff !important;
        }

        .member-code {
          font-weight: 600;
          color: #2563eb;
        }

        /* Floating badge above the cell */
        .profile-badge {
          position: absolute;
          bottom: calc(100% + 8px);
          left: 50%;
          transform: translate(-50%, 5px);

          white-space: nowrap;
          padding: 6px 12px;
          font-size: 11px;
          font-weight: 600;
          color: #fff;
          background: #2563eb;
          border-radius: 6px;

          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: all 0.2s ease;

          z-index: 9999;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        /* Small arrow below badge */
        .profile-badge::after {
          content: "";
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          border: 6px solid transparent;
          border-top-color: #2563eb;
        }

        .clickable-cell:hover .profile-badge {
          opacity: 1;
          visibility: visible;
          transform: translate(-50%, 0);
        }
      `}</style>
      <LokOSFetcher
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        lokos_shg_code={selectedRow?.lokos_shg_code}
        lokos_member_code={selectedRow?.lokos_member_code}
        fallbackData={selectedRow}
      />
    </div>
  );
};

const thStyle = {
  padding: "12px",
  borderBottom: "1px solid #ddd",
  textAlign: "left",
  fontSize: "13px",
  fontWeight: 600,
  position: "sticky",
  top: 0,
  backgroundColor: "#f3f4f6",
  zIndex: 20,
};

const tdStyle = {
  padding: "12px",
  borderBottom: "1px solid #f1f1f1",
  fontSize: "13px",
  cursor: "pointer",
  position: "relative",
  transition: "all 0.25s ease",
};

export default ParticipantTable;

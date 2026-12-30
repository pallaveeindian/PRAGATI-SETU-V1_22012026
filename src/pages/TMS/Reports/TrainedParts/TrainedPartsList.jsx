// src/pages/TMS/Reports/TrainedParts/TrainedPartsList.jsx
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../../../contexts/AuthContext";
import { LOOKUP_API, TMS_API } from "../../../../api/axios";
import { getCanonicalRole } from "../../../../utils/roleUtils";
import {
  ReportLayout,
  ReportTable,
  ExportExcelButton,
  ExportProgressModal,
} from "../Components";
import TrainedPartsFilter from "./TrainedPartsFilter";

const GEOSCOPE_KEY = "ps_user_geoscope";

function isAuthFailure(err) {
  const status = err?.response?.status;
  return status === 401 || status === 403;
}

function safeFirst(arr) {
  return Array.isArray(arr) && arr.length ? arr[0] : null;
}

function formatDateDisplay(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-GB");
}

function formatBoolDisplay(val) {
  if (val === null || val === undefined) return "—";
  return val ? "Yes" : "No";
}

async function resolveTrainingPartnerIdForUser(userId) {
  if (!userId) return null;
  const resp = await TMS_API.trainingPartners.list({
    search: userId,
    fields: "id",
  });
  return resp?.data?.results?.[0]?.id || null;
}

// ==============================================================================
// TABLE COLUMN DEFINITIONS (Exact alignment with TrainedParticipantsReportAPIView)
// ==============================================================================
const BATCH_TABLE_COLUMNS = [
  {
    key: "financial_year",
    label: "Financial Year",
    minWidth: 110,
    align: "center",
  },
  { key: "training_plan_theme_theme_name", label: "Theme Name", minWidth: 160 },
  {
    key: "training_plan_training_name",
    label: "Training Plan Name",
    minWidth: 220,
    wrap: true,
  },
  {
    key: "training_plan_type_of_training",
    label: "Type of Training",
    minWidth: 120,
    align: "center",
  },
  {
    key: "training_plan_level_of_training",
    label: "Plan Level",
    minWidth: 120,
    align: "center",
  },
  { key: "batch_district_name_en", label: "Batch District", minWidth: 150 },
  { key: "batch_block_name_en", label: "Batch Block", minWidth: 150 },
  { key: "partner_name", label: "Training Partner", minWidth: 200, wrap: true },
  {
    key: "centre_venue_name",
    label: "Centre Venue",
    minWidth: 200,
    wrap: true,
  },
  { key: "batch_level", label: "Batch Level", minWidth: 100, align: "center" },
  { key: "batch_type", label: "Batch Type", minWidth: 110, align: "center" },
  {
    key: "batch_status",
    label: "Batch Status",
    minWidth: 120,
    align: "center",
  },
  {
    key: "code",
    label: "Batch Code",
    minWidth: 190,
    cellStyle: { fontWeight: 600, color: "#1d4ed8" },
  },
  {
    key: "master_trainers",
    label: "Master Trainers (Name & Mobile)",
    minWidth: 240,
    wrap: true,
  },
  {
    key: "start_date",
    label: "Start Date",
    minWidth: 110,
    align: "center",
    render: formatDateDisplay,
  },
  {
    key: "end_date",
    label: "End Date",
    minWidth: 110,
    align: "center",
    render: formatDateDisplay,
  },
  {
    key: "training_plan_no_of_days",
    label: "No. of Days",
    minWidth: 95,
    align: "center",
  },
];

const BENEFICIARY_TABLE_COLUMNS = [
  { key: "lokos_shg_code", label: "LokOS SHG Code", minWidth: 150 },
  { key: "lokos_shg_name", label: "LokOS SHG Name", minWidth: 200, wrap: true },
  { key: "lokos_member_code", label: "LokOS Member Code", minWidth: 160 },
  {
    key: "member_name",
    label: "Member Name",
    minWidth: 180,
    cellStyle: { fontWeight: 600 },
  },
  { key: "relation", label: "Relation", minWidth: 110 },
  { key: "relation_name", label: "Relation Name", minWidth: 170 },
  { key: "age", label: "Age", minWidth: 70, align: "center" },
  { key: "gender", label: "Gender", minWidth: 95, align: "center" },
  { key: "designation", label: "Designation", minWidth: 140 },
  { key: "pld_status", label: "PLD Status", minWidth: 100, align: "center" },
  {
    key: "social_category",
    label: "Social Category",
    minWidth: 130,
    align: "center",
  },
  { key: "religion", label: "Religion", minWidth: 110 },
  { key: "mobile", label: "Mobile", minWidth: 130 },
  { key: "education", label: "Education", minWidth: 150 },
  { key: "address", label: "Address", minWidth: 240, wrap: true },
  { key: "district_name_en", label: "Participant District", minWidth: 150 },
  { key: "block_name_en", label: "Participant Block", minWidth: 150 },
  { key: "panchayat_name_en", label: "Panchayat Name", minWidth: 160 },
  { key: "village_name_english", label: "Village Name", minWidth: 160 },
  {
    key: "pri_occupation",
    label: "Primary Occupation",
    minWidth: 180,
    wrap: true,
  },
  {
    key: "sec_occupation",
    label: "Secondary Occupation",
    minWidth: 180,
    wrap: true,
  },
  {
    key: "tert_occupation",
    label: "Tertiary Occupation",
    minWidth: 180,
    wrap: true,
  },
];

const TRAINER_TABLE_COLUMNS = [
  { key: "master_user_username", label: "Username", minWidth: 140 },
  {
    key: "full_name",
    label: "Full Name",
    minWidth: 180,
    cellStyle: { fontWeight: 600 },
  },
  {
    key: "date_of_birth",
    label: "DOB",
    minWidth: 110,
    align: "center",
    render: formatDateDisplay,
  },
  { key: "mobile_no", label: "Mobile No.", minWidth: 130 },
  { key: "aadhaar_no", label: "Aadhaar No.", minWidth: 140 },
  { key: "theme_name", label: "Trainer Theme", minWidth: 160 },
  { key: "designation", label: "Designation", minWidth: 120, align: "center" },
  { key: "empanel_district_name_en", label: "Empanel District", minWidth: 150 },
  { key: "empanel_block_name_en", label: "Empanel Block", minWidth: 150 },
  {
    key: "social_category",
    label: "Social Category",
    minWidth: 130,
    align: "center",
  },
  { key: "gender", label: "Gender", minWidth: 95, align: "center" },
  {
    key: "marital_status",
    label: "Marital Status",
    minWidth: 120,
    align: "center",
  },
  { key: "education", label: "Education", minWidth: 150 },
  {
    key: "parent_or_spouse_name",
    label: "Parent / Spouse Name",
    minWidth: 170,
  },
  {
    key: "induction",
    label: "Induction",
    minWidth: 95,
    align: "center",
    render: formatBoolDisplay,
  },
  {
    key: "tot_smcb",
    label: "TOT SMCB",
    minWidth: 95,
    align: "center",
    render: formatBoolDisplay,
  },
  {
    key: "tot_mffi",
    label: "TOT MFFI",
    minWidth: 95,
    align: "center",
    render: formatBoolDisplay,
  },
  {
    key: "tot_sisd",
    label: "TOT SISD",
    minWidth: 95,
    align: "center",
    render: formatBoolDisplay,
  },
  {
    key: "tot_farm_lh",
    label: "TOT Farm LH",
    minWidth: 105,
    align: "center",
    render: formatBoolDisplay,
  },
  {
    key: "tot_non_farm_lh",
    label: "TOT Non-Farm",
    minWidth: 115,
    align: "center",
    render: formatBoolDisplay,
  },
  {
    key: "tot_model_clf",
    label: "TOT Model CLF",
    minWidth: 115,
    align: "center",
    render: formatBoolDisplay,
  },
  {
    key: "tot_lokos",
    label: "TOT LokOS",
    minWidth: 100,
    align: "center",
    render: formatBoolDisplay,
  },
  {
    key: "success_rate",
    label: "Success Rate",
    minWidth: 110,
    align: "center",
  },
  { key: "bank_name", label: "Bank Name", minWidth: 160 },
  { key: "branch_name", label: "Branch Name", minWidth: 160 },
  { key: "ifsc", label: "IFSC", minWidth: 130 },
  { key: "bank_account_number", label: "Account No.", minWidth: 160 },
];

const STAFF_TABLE_COLUMNS = [
  { key: "employee_id", label: "Employee ID", minWidth: 140 },
  {
    key: "full_name",
    label: "Full Name",
    minWidth: 180,
    cellStyle: { fontWeight: 600 },
  },
  { key: "designation", label: "Designation", minWidth: 180 },
  { key: "employment_type", label: "Employment Type", minWidth: 140 },
  { key: "theme_name", label: "Staff Theme", minWidth: 150 },
  { key: "mobile", label: "Mobile", minWidth: 130 },
  { key: "email", label: "Email", minWidth: 190 },
  {
    key: "doj",
    label: "DOJ",
    minWidth: 110,
    align: "center",
    render: formatDateDisplay,
  },
  {
    key: "dob",
    label: "DOB",
    minWidth: 110,
    align: "center",
    render: formatDateDisplay,
  },
  { key: "gender", label: "Gender", minWidth: 95, align: "center" },
  {
    key: "marital_status",
    label: "Marital Status",
    minWidth: 120,
    align: "center",
  },
  { key: "district_name_en", label: "Staff District", minWidth: 150 },
  { key: "block_name_en", label: "Staff Block", minWidth: 150 },
  { key: "program", label: "Program", minWidth: 140 },
  {
    key: "social_category",
    label: "Social Category",
    minWidth: 130,
    align: "center",
  },
  {
    key: "perma_address",
    label: "Permanent Address",
    minWidth: 230,
    wrap: true,
  },
  { key: "bank_bank_name", label: "Bank Name", minWidth: 160 },
  { key: "bank_branch_branch_name", label: "Branch Name", minWidth: 160 },
  { key: "bank_ifsc_ifsc_code", label: "IFSC", minWidth: 130 },
  { key: "bank_account_no", label: "Account No.", minWidth: 160 },
];

const INITIAL_FILTERS = {
  financial_year: "2026-27",
  participant_type: "BENEFICIARY",
  batch_status: "trained",
  mandals: "",
  district_category: "",
  district: "",
  block: "",
  training_partner: "",
  theme: "",
  training_plan: "",
  type_of_training: "",
  training_plan_level: "",
  pld_status: "",
  religion: "",
  marital_status: "",
  designation: "",
  social_category: "",
};

export default function TrainedPartsList() {
  const { user, logout } = useContext(AuthContext) || {};
  const role = getCanonicalRole(user || {});
  const navigate = useNavigate();

  // Initialization & Error Gate
  const [isInitializing, setIsInitializing] = useState(true);
  const [blockingError, setBlockingError] = useState(null);

  // Filters & Locked RBAC Scope
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const lockedScopeRef = useRef({});
  const defaultLockedFiltersRef = useRef(INITIAL_FILTERS);
  const skipInitialDistrictBlocksRef = useRef(false);
  const skipInitialThemePlansRef = useRef(false);

  // Lookup Lists
  const [mandals, setMandals] = useState([]);
  const [districtCategories, setDistrictCategories] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [partners, setPartners] = useState([]);
  const [themes, setThemes] = useState([]);
  const [plans, setPlans] = useState([]);

  // Report Table State
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [activeModeLabel, setActiveModeLabel] = useState("TRAINED");

  // Live Excel Export Progress State
  const [exportState, setExportState] = useState({
    isOpen: false,
    jobId: null,
    status: "idle",
    progress: 0,
    processedRows: 0,
    totalRows: 0,
    elapsedSeconds: 0,
    message: "",
    filename: "",
    error: null,
  });
  const pollTimerRef = useRef(null);

  // RBAC Lock Map per Role
  const locks = useMemo(
    () => ({
      district: ["bmmu", "dmmu", "dtp"].includes(role),
      block: role === "bmmu",
      partner: ["training_partner", "dtp"].includes(role),
      theme: role === "smmu",
    }),
    [role],
  );

  // Cleanup export polling timer on unmount
  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, []);

  const handleRelogin = async () => {
    try {
      localStorage.removeItem(GEOSCOPE_KEY);
    } catch {}
    try {
      if (logout) await logout();
    } finally {
      navigate("/", { replace: true });
    }
  };

  function reportApiFailure(resourceName, err) {
    console.error(`Failed to load ${resourceName}:`, err);
    if (isAuthFailure(err)) {
      setBlockingError({
        action: "relogin",
        title: "Session Expired or Unauthorized",
        message: `Authorization failed while loading ${resourceName}. Please re-login to continue.`,
      });
    } else {
      setBlockingError({
        action: "reload",
        title: `Failed to Load ${resourceName}`,
        message: `${resourceName} failed to load. Please check your connection and reload the page.`,
      });
    }
  }

  function buildScopedQueryParams(
    activeFilters,
    scopeOverride = null,
    extra = {},
  ) {
    const scope = scopeOverride || lockedScopeRef.current || {};
    const pType = String(
      activeFilters.participant_type || "BENEFICIARY",
    ).toUpperCase();

    const params = {
      financial_year: activeFilters.financial_year || "2026-27",
      participant_type: pType,
      batch_status: activeFilters.batch_status || "trained",
      mandals: activeFilters.mandals,
      district_category: activeFilters.district_category,
      district: activeFilters.district,
      block: activeFilters.block,
      training_partner: activeFilters.training_partner,
      theme: activeFilters.theme,
      training_plan: activeFilters.training_plan,
      type_of_training: activeFilters.type_of_training,
      training_plan_level: activeFilters.training_plan_level,
      social_category: activeFilters.social_category,
      designation: activeFilters.designation,
      ...(pType === "BENEFICIARY"
        ? {
            pld_status: activeFilters.pld_status,
            religion: activeFilters.religion,
          }
        : {
            marital_status: activeFilters.marital_status,
          }),
    };

    // Strip disallowed state-level classifiers for district/block-locked users
    if (["bmmu", "dmmu", "dtp"].includes(role)) {
      delete params.mandals;
      delete params.district_category;
    }

    // Apply authoritative RBAC locked scope LAST so user/stale filters can never bypass it
    if (role === "bmmu") {
      if (!scope.block) return null;
      params.block = scope.block;
      if (scope.district) params.district = scope.district;
    } else if (role === "dmmu") {
      if (!scope.district) return null;
      params.district = scope.district;
    } else if (role === "dtp") {
      if (!scope.district || !scope.partner) return null;
      params.district = scope.district;
      params.training_partner = scope.partner;
    } else if (role === "training_partner") {
      if (!scope.partner) return null;
      params.training_partner = scope.partner;
    } else if (role === "smmu") {
      if (!scope.theme) return null;
      params.theme = scope.theme;
    }

    const combined = { ...params, ...extra };
    return Object.fromEntries(
      Object.entries(combined).filter(
        ([, v]) => v !== undefined && v !== null && String(v).trim() !== "",
      ),
    );
  }

  function verifyRbacScope(results, cleanParams, scopeOverride = null) {
    const scope = scopeOverride || lockedScopeRef.current || {};
    const expectedDistrict = ["bmmu", "dmmu", "dtp"].includes(role)
      ? scope.district
      : cleanParams.district || null;
    const expectedBlock =
      role === "bmmu" ? scope.block : cleanParams.block || null;

    const hasDistrictViolation =
      Boolean(expectedDistrict) &&
      results.some((r) => {
        const candidates = [
          r.batch_district_id,
          r.district_id,
          r.empanel_district_id,
        ].filter((v) => v !== null && v !== undefined && v !== "");
        if (candidates.length === 0) return false;
        return !candidates.some((v) => String(v) === String(expectedDistrict));
      });

    const hasBlockViolation =
      Boolean(expectedBlock) &&
      results.some((r) => {
        const candidates = [
          r.batch_block_id,
          r.block_id,
          r.empanel_block_id,
        ].filter((v) => v !== null && v !== undefined && v !== "");
        if (candidates.length === 0) return false;
        return !candidates.some((v) => String(v) === String(expectedBlock));
      });

    if (hasDistrictViolation || hasBlockViolation) {
      setRows([]);
      setTotalCount(0);
      setBlockingError({
        action: "reload",
        title: "Location Scope Mismatch",
        message: hasDistrictViolation
          ? "The returned participant records did not match the assigned District filter. Please reload the page to load the correct data."
          : "The returned participant records did not match the assigned Block filter. Please reload the page to load the correct data.",
      });
      return false;
    }

    return true;
  }

  async function fetchReportData(
    pageToFetch = 1,
    sizeToFetch = pageSize,
    overrides = {},
  ) {
    if (!user?.id) return false;
    setLoading(true);
    try {
      const activeFilters = overrides.filtersOverride || filters;
      const activeScope = overrides.scopeOverride || lockedScopeRef.current;

      const cleanParams = buildScopedQueryParams(activeFilters, activeScope, {
        page: pageToFetch,
        page_size: sizeToFetch,
      });

      if (!cleanParams) {
        setRows([]);
        setTotalCount(0);
        setBlockingError({
          action: "relogin",
          title: "Assigned Scope Unavailable",
          message:
            "Your assigned location, theme, or partner scope could not be verified. Please re-login to continue.",
        });
        return false;
      }

      const resp = await TMS_API.trainedParticipantsReport.list(cleanParams);
      const data = resp?.data || {};
      const results = Array.isArray(data.results) ? data.results : [];

      if (!verifyRbacScope(results, cleanParams, activeScope)) {
        return false;
      }

      setRows(results);
      setTotalCount(Number(data.count || 0));
      setCurrentPage(Number(data.current_page || pageToFetch));
      setTotalPages(Number(data.total_pages || 1));
      setActiveModeLabel(data.mode || "TRAINED");
      return true;
    } catch (err) {
      setRows([]);
      setTotalCount(0);
      reportApiFailure("Trained Participants Report", err);
      return false;
    } finally {
      setLoading(false);
    }
  }

  // ============================================================================
  // DETERMINISTIC INITIALIZATION (Geoscope + All Lookups + Initial Report Page)
  // ============================================================================
  useEffect(() => {
    let active = true;
    let authWaitTimer = null;

    setIsInitializing(true);
    setBlockingError(null);
    setRows([]);
    setTotalCount(0);
    setCurrentPage(1);
    setBlocks([]);
    setPlans([]);
    lockedScopeRef.current = {};

    try {
      localStorage.removeItem(GEOSCOPE_KEY);
    } catch {}

    if (!user?.id || !role) {
      authWaitTimer = setTimeout(() => {
        if (!active) return;
        setBlockingError({
          action: "relogin",
          title: "Session Issue Detected",
          message:
            "Your login session or user role could not be verified. Please re-login to continue.",
        });
      }, 1500);
      return () => {
        active = false;
        if (authWaitTimer) clearTimeout(authWaitTimer);
      };
    }

    const initializePage = async () => {
      try {
        const nextFilters = { ...INITIAL_FILTERS };
        const resolvedScope = {};

        // 1. Districts & Themes
        let dRes;
        try {
          dRes = await LOOKUP_API.districts.list({ page_size: 100 });
        } catch (err) {
          if (active) reportApiFailure("Districts", err);
          return;
        }
        if (!active) return;
        setDistricts(dRes?.data?.results || []);

        let tRes;
        try {
          tRes = await TMS_API.trainingThemes.list({ page_size: 100 });
        } catch (err) {
          if (active) reportApiFailure("Training Themes", err);
          return;
        }
        if (!active) return;
        const allThemes = tRes?.data?.results || [];

        if (role === "smmu") {
          const myTheme = allThemes.find(
            (t) => Number(t.expert) === Number(user?.id),
          );
          if (!myTheme) {
            setBlockingError({
              action: "relogin",
              title: "Theme Assignment Missing",
              message:
                "No training theme is assigned to your account. Please re-login or contact support.",
            });
            return;
          }
          setThemes([myTheme]);
          nextFilters.theme = String(myTheme.id);
          resolvedScope.theme = String(myTheme.id);

          try {
            const plRes = await TMS_API.trainingPlans.list({
              theme: myTheme.id,
              page_size: 200,
            });
            if (!active) return;
            skipInitialThemePlansRef.current = true;
            setPlans(plRes?.data?.results || []);
          } catch (err) {
            if (active) reportApiFailure("Training Plans", err);
            return;
          }
        } else {
          setThemes(allThemes);
        }

        // 2. Mandals & District Categories (for non-district/block locked roles)
        if (!["bmmu", "dmmu", "dtp"].includes(role)) {
          try {
            const [mRes, dcRes] = await Promise.all([
              LOOKUP_API.mandals.list({ page_size: 100 }),
              LOOKUP_API.district_categories.list(),
            ]);
            if (!active) return;
            setMandals(mRes?.data?.results || []);
            setDistrictCategories(dcRes?.data?.results || []);
          } catch (err) {
            if (active) reportApiFailure("Mandals / District Categories", err);
            return;
          }
        }

        // 3. Training Partners
        if (role === "training_partner") {
          let pid;
          try {
            pid = await resolveTrainingPartnerIdForUser(user.id);
          } catch (err) {
            if (active) reportApiFailure("Training Partner Profile", err);
            return;
          }
          if (!active) return;

          if (!pid) {
            setBlockingError({
              action: "relogin",
              title: "Training Partner Account Missing",
              message:
                "No Training Partner profile is linked to your account. Please re-login.",
            });
            return;
          }

          try {
            const pRes = await TMS_API.trainingPartners.retrieve(pid);
            if (!active) return;
            const partnerObj = pRes?.data;
            setPartners(
              partnerObj
                ? [partnerObj]
                : [{ id: pid, name: `Partner #${pid}` }],
            );
          } catch (err) {
            if (active) reportApiFailure("Training Partner Details", err);
            return;
          }

          resolvedScope.partner = String(pid);
          nextFilters.training_partner = String(pid);
        } else if (role !== "dtp") {
          try {
            const pRes = await TMS_API.trainingPartners.list({
              page_size: 200,
            });
            if (!active) return;
            setPartners(pRes?.data?.results || []);
          } catch (err) {
            if (active) reportApiFailure("Training Partners", err);
            return;
          }
        }

        // 4. Geoscope Resolution for BMMU / DMMU / DTP
        if (["bmmu", "dmmu", "dtp"].includes(role)) {
          let geo;
          try {
            const geoResp = await LOOKUP_API.userGeoscopeByUserId(user.id);
            geo = geoResp?.data || null;
          } catch (err) {
            if (active) reportApiFailure("Assigned Location (Geoscope)", err);
            return;
          }
          if (!active) return;

          if (!geo) {
            setBlockingError({
              action: "relogin",
              title: "Assigned Location Unavailable",
              message:
                "Your assigned location scope could not be verified. Please re-login.",
            });
            return;
          }

          try {
            localStorage.setItem(GEOSCOPE_KEY, JSON.stringify(geo));
          } catch {}

          let resolvedDistrictId =
            geo?.district_id ??
            geo?.district ??
            safeFirst(geo?.districts) ??
            null;
          const resolvedBlockId =
            geo?.block_id ?? geo?.block ?? safeFirst(geo?.blocks) ?? null;

          if (role === "bmmu") {
            if (!resolvedBlockId) {
              setBlockingError({
                action: "relogin",
                title: "Block Scope Missing",
                message:
                  "Your assigned Block could not be identified. Please re-login.",
              });
              return;
            }

            // Ensure BMMU's block & parent district are both populated for locked dropdowns
            let bmmuBlocks = [];
            try {
              if (resolvedDistrictId) {
                const blkRes = await LOOKUP_API.blocks.list({
                  district_id: resolvedDistrictId,
                  page_size: 100,
                });
                bmmuBlocks = blkRes?.data?.results || [];
              } else {
                const singleBlk =
                  await LOOKUP_API.blocks.retrieve(resolvedBlockId);
                const blkObj = singleBlk?.data;
                if (blkObj) {
                  bmmuBlocks = [blkObj];
                  resolvedDistrictId =
                    blkObj.district_id ?? blkObj.district ?? null;
                }
              }
            } catch (err) {
              if (active) reportApiFailure("Assigned Block Details", err);
              return;
            }
            if (!active) return;

            skipInitialDistrictBlocksRef.current = true;
            setBlocks(bmmuBlocks);
            resolvedScope.block = String(resolvedBlockId);
            nextFilters.block = String(resolvedBlockId);
            if (resolvedDistrictId) {
              resolvedScope.district = String(resolvedDistrictId);
              nextFilters.district = String(resolvedDistrictId);
            }
          }

          if (role === "dmmu" || role === "dtp") {
            if (!resolvedDistrictId) {
              setBlockingError({
                action: "relogin",
                title: "District Scope Missing",
                message:
                  "Your assigned District could not be identified. Please re-login.",
              });
              return;
            }

            resolvedScope.district = String(resolvedDistrictId);
            nextFilters.district = String(resolvedDistrictId);

            try {
              const blkRes = await LOOKUP_API.blocks.list({
                district_id: resolvedDistrictId,
                page_size: 100,
              });
              if (!active) return;
              skipInitialDistrictBlocksRef.current = true;
              setBlocks(blkRes?.data?.results || []);
            } catch (err) {
              if (active) reportApiFailure("Blocks", err);
              return;
            }
          }

          if (role === "dtp") {
            let partnerId;
            try {
              const partnerRes = await TMS_API.parentPartner();
              partnerId = partnerRes?.data?.partner_id;
            } catch (err) {
              if (active) reportApiFailure("Parent Partner Details", err);
              return;
            }
            if (!active) return;

            if (!partnerId) {
              setBlockingError({
                action: "relogin",
                title: "Training Partner Mapping Missing",
                message:
                  "Your assigned Training Partner could not be identified. Please re-login.",
              });
              return;
            }

            try {
              const pRes = await TMS_API.trainingPartners.retrieve(partnerId);
              if (!active) return;
              const partnerObj = pRes?.data;
              setPartners(
                partnerObj
                  ? [partnerObj]
                  : [{ id: partnerId, name: `Partner #${partnerId}` }],
              );
            } catch (err) {
              if (active) reportApiFailure("Training Partner Details", err);
              return;
            }

            resolvedScope.partner = String(partnerId);
            nextFilters.training_partner = String(partnerId);
          }
        }

        if (!active) return;

        lockedScopeRef.current = resolvedScope;
        defaultLockedFiltersRef.current = nextFilters;
        setFilters(nextFilters);

        const ok = await fetchReportData(1, pageSize, {
          scopeOverride: resolvedScope,
          filtersOverride: nextFilters,
        });

        if (active && ok) {
          setIsInitializing(false);
        }
      } catch (err) {
        console.error("Unexpected report initialization error:", err);
        if (active) {
          setBlockingError({
            action: "relogin",
            title: "Unexpected Session Problem",
            message:
              "An unexpected problem occurred while loading this report. Please re-login.",
          });
        }
      }
    };

    initializePage();

    return () => {
      active = false;
      if (authWaitTimer) clearTimeout(authWaitTimer);
    };
  }, [user?.id, role]);

  // Cascading Blocks when District changes (for non-BMMU roles)
  useEffect(() => {
    if (isInitializing || role === "bmmu") return;
    if (skipInitialDistrictBlocksRef.current) {
      skipInitialDistrictBlocksRef.current = false;
      return;
    }
    if (!filters.district) {
      setBlocks([]);
      return;
    }
    LOOKUP_API.blocks
      .list({ district_id: filters.district, page_size: 100 })
      .then((r) => setBlocks(r?.data?.results || []))
      .catch((err) => {
        setBlocks([]);
        reportApiFailure("Blocks", err);
      });
  }, [filters.district, isInitializing, role]);

  // Cascading Training Plans when Theme changes
  useEffect(() => {
    if (isInitializing) return;
    if (skipInitialThemePlansRef.current) {
      skipInitialThemePlansRef.current = false;
      return;
    }
    if (!filters.theme) {
      setPlans([]);
      return;
    }
    TMS_API.trainingPlans
      .list({ theme: filters.theme, page_size: 200 })
      .then((r) => setPlans(r?.data?.results || []))
      .catch((err) => {
        setPlans([]);
        reportApiFailure("Training Plans", err);
      });
  }, [filters.theme, isInitializing]);

  // ============================================================================
  // FILTER HANDLERS
  // ============================================================================
  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "district" && !locks.block) {
        next.block = "";
      }
      if (key === "theme") {
        next.training_plan = "";
      }
      if (key === "participant_type") {
        next.pld_status = "";
        next.religion = "";
        next.marital_status = "";
        next.designation = "";
      }
      return next;
    });
  };

  const handleResetFilters = () => {
    const resetTarget = { ...defaultLockedFiltersRef.current };
    setFilters(resetTarget);
    fetchReportData(1, pageSize, { filtersOverride: resetTarget });
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    fetchReportData(1, newSize);
  };

  // ============================================================================
  // ASYNC EXCEL EXPORT WITH LIVE PROGRESS POLLING (0% -> 100% -> AUTO DOWNLOAD)
  // ============================================================================
  const triggerBlobDownload = async (jobId, fallbackFilename) => {
    try {
      setExportState((prev) => ({
        ...prev,
        status: "downloading",
        message: "Downloading Excel file to your device...",
      }));

      const fileResp =
        await TMS_API.trainedParticipantsReport.exportDownload(jobId);
      const blob = new Blob([fileResp.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fallbackFilename || `${jobId}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setExportState((prev) => ({
        ...prev,
        status: "completed",
        progress: 100,
        message: `Excel downloaded successfully (${Number(prev.totalRows || 0).toLocaleString()} rows).`,
      }));
    } catch (err) {
      console.error("Excel file download failed:", err);
      setExportState((prev) => ({
        ...prev,
        status: "failed",
        error:
          err?.response?.data?.error ||
          "Export finished on server, but downloading the file failed. Please try again.",
      }));
    }
  };

  const handleStartExcelExport = async () => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }

    const cleanParams = buildScopedQueryParams(filters);
    if (!cleanParams) {
      setBlockingError({
        action: "relogin",
        title: "Assigned Scope Unavailable",
        message:
          "Your assigned scope could not be verified for export. Please re-login.",
      });
      return;
    }

    setExportState({
      isOpen: true,
      jobId: null,
      status: "queued",
      progress: 0,
      processedRows: 0,
      totalRows: 0,
      elapsedSeconds: 0,
      message: "Starting background Excel export job...",
      filename: "",
      error: null,
    });

    try {
      const startResp =
        await TMS_API.trainedParticipantsReport.exportStart(cleanParams);
      const job = startResp?.data || {};
      const jobId = job.job_id;

      if (!jobId) {
        throw new Error("Server did not return an export job ID.");
      }

      setExportState((prev) => ({
        ...prev,
        jobId,
        status: job.status || "queued",
        progress: Number(job.progress || 0),
        filename: job.filename || "",
        message: job.message || "Export job started...",
      }));

      // Poll live progress every 1 second
      pollTimerRef.current = setInterval(async () => {
        try {
          const statusResp =
            await TMS_API.trainedParticipantsReport.exportStatus(jobId);
          const cur = statusResp?.data || {};

          setExportState((prev) => ({
            ...prev,
            status: cur.status || prev.status,
            progress: Number(cur.progress ?? prev.progress),
            processedRows: Number(cur.processed_rows ?? prev.processedRows),
            totalRows: Number(cur.total_rows ?? prev.totalRows),
            elapsedSeconds: Number(cur.elapsed_seconds ?? prev.elapsedSeconds),
            message: cur.message || prev.message,
            filename: cur.filename || prev.filename,
            error: cur.error || null,
          }));

          if (cur.status === "completed") {
            clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
            await triggerBlobDownload(jobId, cur.filename || job.filename);
          } else if (cur.status === "failed") {
            clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
          }
        } catch (pollErr) {
          clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
          setExportState((prev) => ({
            ...prev,
            status: "failed",
            error:
              pollErr?.response?.data?.error ||
              "Lost connection while checking export progress.",
          }));
        }
      }, 1000);
    } catch (err) {
      console.error("Failed to start Excel export:", err);
      if (isAuthFailure(err)) {
        setExportState((prev) => ({ ...prev, isOpen: false }));
        reportApiFailure("Excel Export", err);
      } else {
        setExportState((prev) => ({
          ...prev,
          status: "failed",
          error:
            err?.response?.data?.error ||
            err?.message ||
            "Failed to start Excel export.",
        }));
      }
    }
  };

  const handleCloseExportModal = () => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    setExportState((prev) => ({ ...prev, isOpen: false }));
  };

  // ============================================================================
  // DYNAMIC COLUMNS BASED ON PARTICIPANT TYPE
  // ============================================================================
  const activeColumns = useMemo(() => {
    const pType = String(
      filters.participant_type || "BENEFICIARY",
    ).toUpperCase();
    if (pType === "TRAINER") {
      return [...BATCH_TABLE_COLUMNS, ...TRAINER_TABLE_COLUMNS];
    }
    if (pType === "STAFF") {
      return [...BATCH_TABLE_COLUMNS, ...STAFF_TABLE_COLUMNS];
    }
    return [...BATCH_TABLE_COLUMNS, ...BENEFICIARY_TABLE_COLUMNS];
  }, [filters.participant_type]);

  const isExportBusy = ["queued", "processing", "downloading"].includes(
    exportState.status,
  );

  return (
    <ReportLayout
      title="TMS Participant Report (Trained / Dropout / Enrolled)"
      subtitle={`Financial Year: ${filters.financial_year} • Type: ${filters.participant_type} • View: ${activeModeLabel}`}
      isInitializing={isInitializing}
      initMessage="Loading assigned scope, filters, and participant report..."
      blockingError={blockingError}
      onRelogin={handleRelogin}
      headerActions={
        <ExportExcelButton
          exporting={isExportBusy}
          progress={exportState.progress}
          disabled={loading || totalCount === 0}
          onClick={handleStartExcelExport}
        />
      }
    >
      <TrainedPartsFilter
        role={role}
        filters={filters}
        onFilterChange={handleFilterChange}
        onFetch={() => fetchReportData(1, pageSize)}
        onReset={handleResetFilters}
        loading={loading}
        locks={locks}
        lookups={{
          mandals,
          districtCategories,
          districts,
          blocks,
          partners,
          themes,
          plans,
        }}
      />

      <ReportTable
        columns={activeColumns}
        rows={rows}
        loading={loading}
        totalCount={totalCount}
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={(p) => fetchReportData(p, pageSize)}
        onPageSizeChange={handlePageSizeChange}
        summaryStrip={
          <>
            <span>
              <strong>Active Category:</strong> {activeModeLabel} (
              {filters.participant_type})
            </span>
            <span>
              <strong>Total Matching Records:</strong>{" "}
              {Number(totalCount || 0).toLocaleString()}
            </span>
          </>
        }
      />

      <ExportProgressModal
        isOpen={exportState.isOpen}
        status={exportState.status}
        progress={exportState.progress}
        processedRows={exportState.processedRows}
        totalRows={exportState.totalRows}
        elapsedSeconds={exportState.elapsedSeconds}
        message={exportState.message}
        filename={exportState.filename}
        error={exportState.error}
        onDownloadAgain={
          exportState.jobId
            ? () => triggerBlobDownload(exportState.jobId, exportState.filename)
            : null
        }
        onClose={handleCloseExportModal}
      />
    </ReportLayout>
  );
}

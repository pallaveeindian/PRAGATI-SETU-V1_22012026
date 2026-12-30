// src/pages/TMS/Reports/TrainedParts/TrainedPartsFilter.jsx
import React from "react";
import { ReportFilterPanel, FilterSelect, FilterInput } from "../Components";

const FINANCIAL_YEAR_OPTIONS = [
  { value: "2025-26", label: "2025-26" },
  { value: "2026-27", label: "2026-27" },
];

const PARTICIPANT_TYPE_OPTIONS = [
  { value: "BENEFICIARY", label: "Beneficiary" },
  { value: "TRAINER", label: "Master Trainer" },
  { value: "STAFF", label: "Staff" },
];

const BATCH_STATUS_MODE_OPTIONS = [
  { value: "trained", label: "Trained Participants Only" },
  { value: "dropout", label: "Dropout Participants Only" },
  { value: "total_batch", label: "Total Enrolled (All Non-Draft Batches)" },
  { value: "scheduled_batch", label: "Scheduled Batches" },
  { value: "pending_batch", label: "Pending Batches (At DMMU/SMMU)" },
  { value: "ongoing_batch", label: "Ongoing Batches" },
  { value: "completed_batch", label: "Completed Batches" },
  { value: "review_batch", label: "Review Batches (For Verification)" },
  { value: "closed_batch", label: "Closed Batches" },
  { value: "rejected_batch", label: "Rejected Batches" },
  {
    value: "total_completed_batch",
    label: "Total Completed (Completed + Review + Closed)",
  },
];

const TYPE_OF_TRAINING_OPTIONS = [
  { value: "RES", label: "Residential" },
  { value: "NON RES", label: "Non-residential" },
  { value: "OTHER", label: "Other" },
];

const PLAN_LEVEL_OPTIONS = [
  { value: "VILLAGE", label: "Village" },
  { value: "SHG", label: "SHG" },
  { value: "CLF", label: "CLF" },
  { value: "BLOCK", label: "Block" },
  { value: "BLOCK_DISTRICT", label: "Block / District" },
  { value: "CMTC/BLOCK", label: "CMTC / Block" },
  { value: "DISTRICT", label: "District" },
  { value: "STATE", label: "State" },
  { value: "WITHIN_STATE", label: "Within State" },
  { value: "OUTSIDE_STATE", label: "Outside State" },
];

const PLD_STATUS_OPTIONS = [
  { value: "YES", label: "YES" },
  { value: "NO", label: "NO" },
];

const SOCIAL_CATEGORY_OPTIONS = [
  { value: "SC", label: "SC" },
  { value: "ST", label: "ST" },
  { value: "OBC", label: "OBC" },
  { value: "GENERAL", label: "General" },
  { value: "MINORITY", label: "Minority" },
  { value: "OTHER", label: "Other" },
];

const RELIGION_OPTIONS = [
  { value: "HINDU", label: "Hindu" },
  { value: "MUSLIM", label: "Muslim" },
  { value: "SIKH", label: "Sikh" },
  { value: "CHRISTIAN", label: "Christian" },
  { value: "BUDDHIST", label: "Buddhist" },
  { value: "JAIN", label: "Jain" },
  { value: "OTHER", label: "Other" },
];

const MARITAL_STATUS_OPTIONS = [
  { value: "MARRIED", label: "Married" },
  { value: "UNMARRIED", label: "Unmarried" },
  { value: "WIDOW", label: "Widow" },
  { value: "DIVORCED", label: "Divorced" },
  { value: "SEPARATED", label: "Separated" },
];

export default function TrainedPartsFilter({
  role,
  filters,
  onFilterChange,
  onFetch,
  onReset,
  loading = false,
  locks = {},
  lookups = {},
}) {
  const {
    mandals = [],
    districtCategories = [],
    districts = [],
    blocks = [],
    partners = [],
    themes = [],
    plans = [],
  } = lookups;

  const isDistrictLocked = Boolean(locks.district);
  const isBlockLocked = Boolean(locks.block);
  const isPartnerLocked = Boolean(locks.partner);
  const isThemeLocked = Boolean(locks.theme);

  // State-level geographic classifiers are hidden when user is already locked to a District/Block
  const showStateGeoFilters = !isDistrictLocked && !isBlockLocked;

  const pType = String(filters.participant_type || "BENEFICIARY").toUpperCase();

  const roleBadge = role ? `Access Scope: ${role.toUpperCase()}` : "";

  return (
    <ReportFilterPanel
      title="Participant Report Filters"
      badgeText={roleBadge}
      loading={loading}
      onFetch={onFetch}
      onReset={onReset}
      fetchLabel="Fetch Participants"
    >
      {/* 1. REQUIRED CORE FILTERS */}
      <FilterSelect
        label="Financial Year"
        required
        includePlaceholder={false}
        value={filters.financial_year}
        options={FINANCIAL_YEAR_OPTIONS}
        onChange={(v) => onFilterChange("financial_year", v)}
      />

      <FilterSelect
        label="Participant Type"
        required
        includePlaceholder={false}
        value={filters.participant_type}
        options={PARTICIPANT_TYPE_OPTIONS}
        onChange={(v) => onFilterChange("participant_type", v)}
      />

      <FilterSelect
        label="Batch / Training Status"
        includePlaceholder={false}
        value={filters.batch_status}
        options={BATCH_STATUS_MODE_OPTIONS}
        onChange={(v) => onFilterChange("batch_status", v)}
      />

      {/* 2. GEOGRAPHIC FILTERS (RBAC LOCKED PER ROLE) */}
      {showStateGeoFilters && (
        <>
          <FilterSelect
            label="Mandal"
            placeholder="All Mandals"
            value={filters.mandals}
            options={mandals.map((m) => ({
              value: String(m.id),
              label: m.name,
            }))}
            onChange={(v) => onFilterChange("mandals", v)}
          />

          <FilterSelect
            label="District Category"
            placeholder="All Categories"
            value={filters.district_category}
            options={districtCategories.map((c) => ({
              value: String(c.id),
              label: c.name,
            }))}
            onChange={(v) => onFilterChange("district_category", v)}
          />
        </>
      )}

      <FilterSelect
        label="District"
        placeholder="All Districts"
        value={filters.district}
        locked={isDistrictLocked}
        options={districts.map((d) => ({
          value: String(d.district_id),
          label: d.district_name_en,
        }))}
        onChange={(v) => onFilterChange("district", v)}
      />

      {(filters.district || isBlockLocked) && (
        <FilterSelect
          label="Block"
          placeholder="All Blocks"
          value={filters.block}
          locked={isBlockLocked}
          options={blocks.map((b) => ({
            value: String(b.block_id),
            label: b.block_name_en,
          }))}
          onChange={(v) => onFilterChange("block", v)}
        />
      )}

      {/* 3. TRAINING PARTNER, THEME & PLAN FILTERS */}
      <FilterSelect
        label="Training Partner"
        placeholder="All Training Partners"
        value={filters.training_partner}
        locked={isPartnerLocked}
        options={partners.map((p) => ({
          value: String(p.id),
          label: p.name,
        }))}
        onChange={(v) => onFilterChange("training_partner", v)}
      />

      <FilterSelect
        label="Training Theme"
        placeholder="All Themes"
        value={filters.theme}
        locked={isThemeLocked}
        options={themes.map((t) => ({
          value: String(t.id),
          label: t.theme_name,
        }))}
        onChange={(v) => onFilterChange("theme", v)}
      />

      <FilterSelect
        label="Training Plan"
        placeholder={
          filters.theme
            ? "All Plans in Theme"
            : "Select Theme First / All Plans"
        }
        value={filters.training_plan}
        disabled={plans.length === 0}
        options={plans.map((p) => ({
          value: String(p.id),
          label: p.training_name,
        }))}
        onChange={(v) => onFilterChange("training_plan", v)}
      />

      <FilterSelect
        label="Type of Training"
        placeholder="All Types"
        value={filters.type_of_training}
        options={TYPE_OF_TRAINING_OPTIONS}
        onChange={(v) => onFilterChange("type_of_training", v)}
      />

      <FilterSelect
        label="Training Plan Level"
        placeholder="All Plan Levels"
        value={filters.training_plan_level}
        options={PLAN_LEVEL_OPTIONS}
        onChange={(v) => onFilterChange("training_plan_level", v)}
      />

      {/* 4. PARTICIPANT ATTRIBUTE FILTERS */}
      {pType === "BENEFICIARY" && (
        <>
          <FilterSelect
            label="PLD Status"
            placeholder="All PLD Statuses"
            value={filters.pld_status}
            options={PLD_STATUS_OPTIONS}
            onChange={(v) => onFilterChange("pld_status", v)}
          />

          <FilterSelect
            label="Religion"
            placeholder="All Religions"
            value={filters.religion}
            options={RELIGION_OPTIONS}
            onChange={(v) => onFilterChange("religion", v)}
          />
        </>
      )}

      {(pType === "TRAINER" || pType === "STAFF") && (
        <FilterSelect
          label="Marital Status"
          placeholder="All Marital Statuses"
          value={filters.marital_status}
          options={MARITAL_STATUS_OPTIONS}
          onChange={(v) => onFilterChange("marital_status", v)}
        />
      )}

      <FilterSelect
        label="Social Category"
        placeholder="All Social Categories"
        value={filters.social_category}
        options={SOCIAL_CATEGORY_OPTIONS}
        onChange={(v) => onFilterChange("social_category", v)}
      />

      <FilterInput
        label="Designation"
        value={filters.designation}
        placeholder="e.g. Member, BRP, BMM..."
        onChange={(v) => onFilterChange("designation", v)}
      />
    </ReportFilterPanel>
  );
}

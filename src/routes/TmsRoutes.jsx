// src/routes/TmsRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

// TMS Dashboards
import BmmuTmsDashboard from "../pages/TMS/BMMU/bmmu_tms_dashboard";
import DmmuTmsDashboard from "../pages/TMS/DMMU/dmmu_tms_dashboard";
import SmmuTmsDashboard from "../pages/TMS/SMMU/smmu_tms_dashboard";
import SmmuCreateTrainingPlan from "../pages/TMS/SMMU/smmu_create_training_plan";
import SmmuListTrainingPlan from "../pages/TMS/SMMU/smmu_list_training_plan";
import SmmuCreatePartnerTargets from "../pages/TMS/SMMU/smmu_create_tp_targets";
import SmmuBulkUploadTargets from "../pages/TMS/SMMU/smmu_bulk_upload_targets";
import TpDashboard from "../pages/TMS/TP/tp_dashboard";
import MtDashboard from "../pages/TMS/MT/mt_dashboard";
import CpDashboard from "../pages/TMS/TP_CP/cp_dashboard";
import CpBatchList from "../pages/TMS/TP_CP/cp_batch_list";
import CpBatchDetail from "../pages/TMS/TP_CP/cp_batch_detail";
import CpAdPerBatchEkyc from "../pages/TMS/TP_CP/attendance/cpad_per_batch_ekyc";
import CpAdPerBatch from "../pages/TMS/TP_CP/attendance/cpad_per_batch";
import CpBatchClosure from "../pages/TMS/TP_CP/cp_batch_closure";

// Training Partner screens
import TpCentreList from "../pages/TMS/TP/tp_centre_list";
import TpCentreRegistration from "../pages/TMS/TP/tp_centre_registration";
import TpListCP from "../pages/TMS/TP/tp_list_cp";
import TpCreateCP from "../pages/TMS/TP/tp_create_cp";
import TpCpAssignment from "../pages/TMS/TP/tp_cp_assignment";
import TpTrainingRequestClosure from "../pages/TMS/TP/tp_tr_closure";
import TpCreateBatch from "../pages/TMS/TP/tp_create_batch";
import TPUserMgmnt from "../pages/TMS/TP/UserMgmnt";
import TpTmsSummary from "../pages/TMS/TP/tp_tmsSummary";

// DTP Screens
import DTPDashboard from "../pages/TMS/DTP/DTPDashboard";
import AssemblerDashboardBatchCreator from "../pages/TMS/BatchCreator/AssemblerDashboardBatchCreator";
import PreviewBatchCreator from "../pages/TMS/BatchCreator/PreviewBatchCreator";

// TMS workflow screens
import CreateTrainingRequest from "../pages/TMS/tms_create_tr";
import TrainingRequestList from "../pages/TMS/TRs/training_req_list";
import TrainingRequestDetail from "../pages/TMS/TRs/training_req_detail";
import TrainingBatchList from "../pages/TMS/TRs/training_batch_list";
import TrainingBatchDetail from "../pages/TMS/TRs/training_batch_detail";
import BatchCertificate from "../pages/TMS/TRs/batch_certificate";
import BmmuCreateTrainingPlan from "../pages/TMS/BMMU/bmmu_create_training_plan";
import DmmuTrReview from "../pages/TMS/DMMU/dmmu_tr_review";
import DmmuBatchReview from "../pages/TMS/DMMU/dmmu_batch_review";
import DmmuRequestClosure from "../pages/TMS/DMMU/dmmu_request_closure";
import UserMgmnt from "../pages/TMS/UserMgmnt/UserMgmnt";
import TrainingReport from "../pages/TMS/TrainingReport/TrainingReport";
import SmmuTargetAchievement from "../pages/TMS/SMMU/smmu_tp_tva";
import BmmuTargetAchievement from "../pages/TMS/BMMU/bmmu_tp_tvs";
import DmmuTargetAchievement from "../pages/TMS/DMMU/dmmu_tp_tvs";
import TrainingBatchHistory from "../pages/TMS/TRs/TrainingBatchHistory";
import StaffBatchCreatorDashboard from "../pages/TMS/StaffBatchCreator/StaffBatchCreatorDashboard";
import BulkCreateTrainingRequest from "../pages/TMS/tms_bulk_create_tr";

// SMM HR MANAGEMENT
import HrManagement from "../pages/TMS/SMMU/Hrm/HrManagement";

// Backlog Batch Creator
import BacklogBatchDashboard from "../pages/TMS/BacklogBatchCreator/BacklogBatchDashboard";

// Learning Materials Module
import LMList from "../pages/TMS/LearnMat/LMList";
import AddLM from "../pages/TMS/LearnMat/AddLM";

// Master Trainer Management V2
import {
  MTDirectoryConductor,
  MTPendingApprovalsConductor,
  MTProfileRegistrationsConductor,
} from "../pages/TMS/MTManagementV2";

// ELLIGIBILITY CHECKs
import BeneficiaryCheck from "../pages/TMS/EligibilityCheck/BenificiaryCheck";
import TrainerCheck from "../pages/TMS/EligibilityCheck/TrainerCheck";

// TPCP Media Editor
import CpBatchMedia from "../pages/TMS/TP_CP/cp_batch_media";

// Report Section
import TrainedPartsList from "../pages/TMS/Reports/TrainedParts/TrainedPartsList";

export default function TmsRoutes() {
  return (
    <Routes>
      <Route path="training-report" element={<TrainingReport />} />

      {/* SMMU Routes */}
      <Route element={<ProtectedRoute allowedRoles="smmu" />}>
        <Route path="smmu/dashboard" element={<SmmuTmsDashboard />} />
        <Route
          path="smmu/partner-targets"
          element={<SmmuCreatePartnerTargets />}
        />
        <Route
          path="smmu/bulk-assign-targets"
          element={<SmmuBulkUploadTargets />}
        />
        <Route
          path="bulk-create-training-request"
          element={<BulkCreateTrainingRequest />}
        />
        <Route path="smmu/tp-TvA" element={<SmmuTargetAchievement />} />
        <Route
          path="smmu/create-training-plan"
          element={<SmmuCreateTrainingPlan />}
        />
        <Route
          path="smmu/list-training-plans"
          element={<SmmuListTrainingPlan />}
        />
        <Route
          path="smmu/dmmu-users"
          element={<UserMgmnt targetRole="dmmu" />}
        />
        {/* MT Management V2 (SMMU has full access and approvals) */}
        <Route path="smmu/master-trainers" element={<MTDirectoryConductor />} />
        <Route
          path="smmu/master-trainers/approvals"
          element={<MTPendingApprovalsConductor />}
        />
        {/* HRM */}
        <Route
          element={<ProtectedRoute allowedRoles={["smmu", "pmu_admin"]} />}
        >
          <Route path="smmu/hrm" element={<HrManagement />} />
        </Route>
        <Route path="smmu/tms-portal-summary" element={<TpTmsSummary />} />
      </Route>

      {/* MT APPROVAL */}
      <Route
        element={<ProtectedRoute allowedRoles={["bmmu", "dmmu", "smmu"]} />}
      >
        <Route
          path="/master-trainers/status"
          element={<MTProfileRegistrationsConductor />}
        />
      </Route>

      {/* DMMU Routes */}
      <Route element={<ProtectedRoute allowedRoles="dmmu" />}>
        <Route path="dmmu/dashboard" element={<DmmuTmsDashboard />} />
        <Route path="dmmu/tr-review/:id" element={<DmmuTrReview />} />
        <Route path="dmmu/tp-TvA" element={<DmmuTargetAchievement />} />
        <Route
          path="dmmu/bmmu-users"
          element={<UserMgmnt targetRole="bmmu" />}
        />
        {/* MT Management V2 (DMMU is geoscope locked by the component automatically) */}
        <Route path="dmmu/master-trainers" element={<MTDirectoryConductor />} />
        <Route path="dmmu/tms-portal-summary" element={<TpTmsSummary />} />
      </Route>

      {/* BMMU Routes */}
      <Route element={<ProtectedRoute allowedRoles="bmmu" />}>
        <Route path="bmmu/dashboard" element={<BmmuTmsDashboard />} />
        <Route
          path="bmmu/create-training-plan"
          element={<BmmuCreateTrainingPlan />}
        />
        <Route path="bmmu/tp-TvA" element={<BmmuTargetAchievement />} />
        {/* MT Management V2 (DMMU is geoscope locked by the component automatically) */}
        <Route path="bmmu/master-trainers" element={<MTDirectoryConductor />} />
        <Route path="bmmu/tms-portal-summary" element={<TpTmsSummary />} />
      </Route>

      {/* Training Partner Routes */}
      <Route element={<ProtectedRoute allowedRoles="training_partner" />}>
        <Route path="tp/dashboard" element={<TpDashboard />} />
        <Route
          path="tp/staff-batch-creator/:paramTrId"
          element={<StaffBatchCreatorDashboard />}
        />
        <Route
          path="tp/resume-staff-batch"
          element={<StaffBatchCreatorDashboard />}
        />
        <Route path="tp/tms-portal-summary" element={<TpTmsSummary />} />
      </Route>
      <Route
        element={<ProtectedRoute allowedRoles={["training_partner", "dtp"]} />}
      >
        <Route path="tp/centre-list" element={<TpCentreList />} />
        <Route path="tp/centre/new" element={<TpCentreRegistration />} />
        <Route path="tp/centre/:centreId" element={<TpCentreRegistration />} />
        <Route
          path="tp/tr-closure/:id"
          element={<TpTrainingRequestClosure />}
        />
        {/* UNLOCK AFTER TC MODULE */}
        {/* <Route path="tp/batches/create/:id" element={<TpCreateBatch />} /> */}
        <Route path="tp/cp-list" element={<TpListCP />} />
        <Route path="tp/cp/create" element={<TpCreateCP />} />
        <Route path="tp/cp/edit/:cpId" element={<TpCreateCP />} />
        <Route path="tp/cp/assign" element={<TpCpAssignment />} />
        {/* User Management */}
        <Route path="tp/users" element={<TPUserMgmnt />} />
      </Route>

      {/* DTP Routes */}
      <Route element={<ProtectedRoute allowedRoles="dtp" />}>
        {/* <Route path="dtp/dashboard" element={<DTPDashboard />} /> */}
        <Route path="dtp/dashboard" element={<TpTmsSummary />} />
        <Route
          path="batch-creator"
          element={<AssemblerDashboardBatchCreator />}
        />
        <Route path="preview-batch-creator" element={<PreviewBatchCreator />} />
        <Route
          path="backlog-batch-creator"
          element={<BacklogBatchDashboard />}
        />
      </Route>

      {/* TPCP Routes */}
      <Route element={<ProtectedRoute allowedRoles="tp_contact_person" />}>
        <Route path="cp/dashboard" element={<CpDashboard />} />
        <Route path="cp/batch-detail/:id" element={<CpBatchDetail />} />
        <Route
          path="cp/batch-attendance-ekyc/:id"
          element={<CpAdPerBatchEkyc />}
        />
        <Route path="cp/batch-attendance/:id" element={<CpAdPerBatch />} />
        <Route path="cp/batch-list" element={<CpBatchList />} />
        <Route path="cp/batch-closure/:id" element={<CpBatchClosure />} />
        <Route path="cp/batch-media/:id" element={<CpBatchMedia />} />
      </Route>

      {/* Master Trainer Routes */}
      <Route element={<ProtectedRoute allowedRoles="master_trainer" />}>
        <Route path="mt/dashboard" element={<MtDashboard />} />
      </Route>

      {/* Cross-Role Training Requests */}
      <Route
        element={<ProtectedRoute allowedRoles={["smmu", "dmmu", "bmmu"]} />}
      >
        <Route
          path="create-training-request"
          element={<CreateTrainingRequest />}
        />
        <Route path="batch-certificate/:id" element={<BatchCertificate />} />
      </Route>

      {/* Engagement Checks */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={["dmmu", "bmmu", "smmu", "pmu_admin", "dtp"]}
          />
        }
      >
        <Route
          path="engagement-check/beneficiary"
          element={<BeneficiaryCheck />}
        />
        <Route path="engagement-check/trainer" element={<TrainerCheck />} />
      </Route>

      <Route
        element={
          <ProtectedRoute
            allowedRoles={["smmu", "dmmu", "bmmu", "training_partner", "dtp"]}
          />
        }
      >
        <Route path="training-requests" element={<TrainingRequestList />} />
        <Route path="tr-detail/:id" element={<TrainingRequestDetail />} />
        <Route path="batches-list/" element={<TrainingBatchList />} />
        <Route path="batches-list/:id/" element={<TrainingBatchList />} />
      </Route>

      {/* Batch Review and Closure */}
      <Route element={<ProtectedRoute allowedRoles={["smmu", "dmmu"]} />}>
        <Route path="dmmu/batch-review/:id" element={<DmmuBatchReview />} />
        <Route path="dmmu/tr-closure/:id" element={<DmmuRequestClosure />} />
      </Route>

      {/* Batch Detail Permissions */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              "smmu",
              "dmmu",
              "bmmu",
              "training_partner",
              "tp_contact_person",
              "dtp",
              "state_admin",
            ]}
          />
        }
      >
        <Route path="batch-detail/:id" element={<TrainingBatchDetail />} />
        <Route
          path="batches/:batchId/history"
          element={<TrainingBatchHistory />}
        />
      </Route>
      {/* Learning Material Module */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              "smmu",
              "dmmu",
              "bmmu",
              "training_partner",
              "tp_contact_person",
              "dtp",
              "state_admin",
            ]}
          />
        }
      >
        <Route path="learning-materials/list" element={<LMList />} />
        <Route path="learning-materials/add" element={<AddLM />} />
      </Route>
      {/* Reports Module */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              "smmu",
              "dmmu",
              "bmmu",
              "training_partner",
              "dtp",
              "state_admin",
              "pmu_admin",
            ]}
          />
        }
      >
        <Route
          path="reports/trained-parts"
          element={<TrainedPartsList />}
        />
      </Route>
    </Routes>
  );
}

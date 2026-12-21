// src/config/modulesConfig.js
import tmsLogo from "../assets/TMS/tms_logo.png";
import tmsBG from "../assets/LoginBG/tms_space.png";
import esmLogo from "../assets/ems_logo.png";
import epsmsBG from "../assets/LoginBG/epsms_space.png";
import mapBG from "../assets/LoginBG/crpmap_space.png";
import ldmsLogo from "../assets/ldms_logo.png";
import ldmsBG from "../assets/LoginBG/ldms_space.png";
import prernaLogo from "../assets/prernaHd.png";
import mdBG from "../assets/LoginBG/md_space.png";
import BDOLogo from "../assets/BDOLogo.png";
import pmuBG from "../assets/LoginBG/pmu_space.png";
import inactiveBG from "../assets/LoginBG/inactive_space.png";
import mouBG from "../assets/LoginBG/mou_space.png";
import canteenBG from "../assets/LoginBG/canteen_space.png";

export const MODULES_CONFIG = [
  // "2026-12-21T16:00:00"
  {
    id: "tms",
    logo: tmsLogo,
    title: "TMS Portal",
    subtitle: "Training Management System",
    desc: "Manage training programs, capacity building, and skill development workflows efficiently.",
    color: "#2a56cf",
    bg: tmsBG,
    path: "/module-login?module=tms",
    level: "All",
    maintenanceUntil: "2026-12-21T16:00:00",
  },
  {
    id: "crp",
    logo: esmLogo,
    title: "CRP-EP Mapping",
    subtitle: "Enterprise Tracking",
    desc: "Create Community Resource Person accounts and map their respective Panchayat coverage for Udhyam Sakhi App survey filling effectively.",
    color: "#f59e0b",
    bg: mapBG,
    path: "/module-login?module=crp",
    level: "District",
    maintenanceUntil: "2026-12-21T16:00:00",
  },
  {
    id: "ldms",
    logo: ldmsLogo,
    title: "LDMS Portal",
    subtitle: "Lakhpati Didi",
    desc: "Lakhpati Didi Management System is currently under development.",
    color: "#b91c1c",
    bg: ldmsBG,
    path: "/module-login?module=ldms",
    level: "All",
    maintenanceUntil: null,
  },
  {
    id: "mou",
    logo: esmLogo,
    title: "Enterprise MOU",
    subtitle: "Memorandum of Understanding",
    desc: "Securely manage and monitor enterprise MOUs and related institutional agreements.",
    color: "#9333ea",
    bg: mouBG,
    path: "/module-login?module=mou",
    level: "Block",
    // Example of a module under maintenance. Change this date to test the countdown!
    // Format: "YYYY-MM-DDTHH:mm:ss"
    maintenanceUntil: null,
  },
  {
    id: "epsms",
    logo: esmLogo,
    title: "EPSMS Portal",
    subtitle: "Enterprise Sakhi Management System",
    desc: "Securely manage and monitor enterprise Sakhi data submitted by field level CRPs using our Udhyam Sakhi Android App.",
    color: "#ea6733",
    bg: epsmsBG,
    path: "/module-login?module=epsms",
    level: "Block",
    maintenanceUntil: "2026-12-21T16:00:00",
  },
  {
    id: "prerna",
    logo: esmLogo,
    bg: canteenBG,
    title: "Prerna Canteen Portal",
    subtitle: "Portal for Prerna Canteen Management",
    desc: "Portal for Prerna Canteen Management is currently under development.",
    color: "#ea3333",
    path: "/module-login?module=prerna",
    level: "Block",
    maintenanceUntil: null, // "permanent" means ALWAYS INACTIVE
  },
  {
    id: "pmuadmin",
    logo: BDOLogo,
    title: "PMU-IT Admin",
    subtitle: "PMU Login",
    desc: "PMU - IT Login",
    color: "#1a218ade",
    bg: pmuBG,
    path: "/module-login?module=pmuadmin",
    level: "Block",
    maintenanceUntil: "2026-12-21T16:00:00",
    isHidden: true,
  },
  {
    id: "masteradmin",
    logo: prernaLogo,
    title: "Master Admin",
    subtitle: "Master Login",
    desc: "MD - Master Login",
    color: "#1e8a1ade",
    bg: mdBG,
    path: "/module-login?module=admin",
    level: "Block",
    maintenanceUntil: "2026-12-21T16:00:00",
  },
];

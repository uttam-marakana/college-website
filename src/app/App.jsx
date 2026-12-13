import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import SiteLayout from "../components/layout/SiteLayout";
import RequireAdmin from "../components/auth/RequireAdmin";
import UpdateBanner from "../components/common/UpdateBanner";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import SessionGuard from "../components/common/SessionGuard";
import NoticePopup from "../components/common/NoticePopup";
import Home from "../pages/Home";
import { departments } from "../data/academics";
import CourseList from "../pages/CourseList";
import CourseDetail from "../pages/CourseDetail";
import SemesterPage from "../pages/SemesterPage";
import Login from "../pages/Login";
import Register from "../pages/Register";
import StudentProfile from "../pages/StudentProfile";
import ForgotPassword from "../pages/ForgotPassword";
import LegalPage from "../pages/LegalPage";
import { PRIVACY_POLICY, TERMS_OF_USE } from "../legal/policies";
const AdminStudents = lazy(() => import("../pages/admin/AdminStudents"));
import "../styles/pages.css";
import "../styles/admin.css";
import "../styles/sarvodaya.css";
import "../styles/devices.css";

// Public pages are imported directly so the pre-rendered HTML hydrates without a loading state.
// Pages are small; only the admin CMS below is split into its own chunk.
import About from "../pages/About";
import Admissions from "../pages/Admissions";
import Contact from "../pages/Contact";
import ItemDetail from "../pages/ItemDetail";
import Management from "../pages/Management";
import NotFound from "../pages/NotFound";
import { Departments, Faculty, Notices, News, Events } from "../pages/Listings";
import {
  Library,
  Placements,
  IQAC,
  StudentCorner,
  Research,
  Alumni,
  Careers,
  Gallery,
} from "../pages/PhaseC";
import {
  Disclosure,
  Accreditation,
  Policies,
  RTI,
  AntiRagging,
  Grievance,
  ICC,
} from "../pages/Compliance";

// Admin CMS, loaded only when needed.
const AdminLogin = lazy(() => import("../pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("../components/layout/AdminLayout"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminList = lazy(() => import("../pages/admin/AdminList"));
const AdminEdit = lazy(() => import("../pages/admin/AdminEdit"));
const AdminEnquiries = lazy(() => import("../pages/admin/AdminEnquiries"));
const AdminAudit = lazy(() => import("../pages/admin/AdminAudit"));
const AdminRoles = lazy(() => import("../pages/admin/AdminRoles"));

// Detail routes share one generic component. Static fallbacks cover verified academic data.
const detail = (collection, base, label, fallback) => (
  <ItemDetail
    collection={collection}
    backTo={base}
    backLabel={label}
    fallback={fallback}
  />
);

export default function App() {
  return (
    <Suspense fallback={<p className="container section">Loading…</p>}>
      <UpdateBanner />
      <Analytics />
      <SpeedInsights />
      <SessionGuard />
      <NoticePopup />
      <Routes>
        <Route path="admin/login" element={<AdminLogin />} />
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="audit" element={<AdminAudit />} />
          <Route path="roles" element={<AdminRoles />} />
          <Route path=":collection" element={<AdminList />} />
          <Route path=":collection/:id" element={<AdminEdit />} />
        </Route>

        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="management" element={<Management />} />
          <Route path="admissions" element={<Admissions />} />
          <Route path="contact" element={<Contact />} />

          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route
            path="privacy"
            element={<LegalPage document={PRIVACY_POLICY} path="/privacy" />}
          />
          <Route
            path="terms"
            element={<LegalPage document={TERMS_OF_USE} path="/terms" />}
          />

          <Route path="programs" element={<CourseList />} />
          <Route path="programs/:id" element={<CourseDetail />} />
          <Route path="programs/:id/:semesterId" element={<SemesterPage />} />

          <Route path="departments" element={<Departments />} />
          <Route
            path="departments/:id"
            element={detail(
              "departments",
              "/departments",
              "departments",
              departments,
            )}
          />

          <Route path="faculty" element={<Faculty />} />
          <Route
            path="faculty/:id"
            element={detail("faculty", "/faculty", "faculty")}
          />

          <Route path="notices" element={<Notices />} />
          <Route
            path="notices/:id"
            element={detail("notices", "/notices", "notices")}
          />

          <Route path="news" element={<News />} />
          <Route path="news/:id" element={detail("news", "/news", "news")} />

          <Route path="events" element={<Events />} />
          <Route
            path="events/:id"
            element={detail("events", "/events", "events")}
          />

          <Route path="library" element={<Library />} />
          <Route path="placements" element={<Placements />} />
          <Route path="iqac" element={<IQAC />} />
          <Route path="students" element={<StudentCorner />} />

          <Route path="disclosure" element={<Disclosure />} />
          <Route path="accreditation" element={<Accreditation />} />
          <Route path="policies" element={<Policies />} />
          <Route path="rti" element={<RTI />} />
          <Route path="anti-ragging" element={<AntiRagging />} />
          <Route path="grievance" element={<Grievance />} />
          <Route path="icc" element={<ICC />} />

          <Route path="research" element={<Research />} />
          <Route
            path="research/:id"
            element={detail("research", "/research", "research")}
          />

          <Route path="alumni" element={<Alumni />} />
          <Route
            path="alumni/:id"
            element={detail("alumni", "/alumni", "alumni")}
          />

          <Route path="careers" element={<Careers />} />
          <Route
            path="careers/:id"
            element={detail("careers", "/careers", "careers")}
          />

          <Route path="gallery" element={<Gallery />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

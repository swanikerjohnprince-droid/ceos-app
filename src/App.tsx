import { useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { Toaster } from "sonner";
import { SessionProvider, useSession } from "./state/SessionContext";
import { WorkspaceProvider } from "./state/WorkspaceContext";
import { BottomNav, SideNav, TopBar } from "./components/AppShell";
import { Login, Mfa, ForgotPassword } from "./screens/Login";
import { CeoHome } from "./screens/CeoHome";
import { HrHome } from "./screens/HrHome";
import { People } from "./screens/People";
import { EmployeeProfile, EmploymentHistory } from "./screens/EmployeeProfile";
import { Leave, LeaveCalendarPage } from "./screens/Leave";
import { AddEmployee, Archive, Recruitment, Records } from "./screens/HrScreens";
import { Reports, DepartmentReportDetail } from "./screens/Reports";
import { WorkforceMap } from "./screens/Map";
import { Salary } from "./screens/Salary";
import { Alerts, Settings } from "./screens/Alerts";

import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/layout.css";

const pageTitles: Record<string, string> = {
  "/": "The CEO's App",
  "/people": "People",
  "/leave": "Leave",
  "/map": "Workforce map",
  "/reports": "Reports",
  "/recruitment": "Recruitment",
  "/records": "Records",
  "/archive": "Archive",
  "/salary": "Salary intelligence",
  "/alerts": "Alerts",
  "/settings": "Settings",
};

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { signedIn } = useSession();
  const location = useLocation();

  if (!signedIn) {
    /* Remember where the user was heading, so signing in can take them back
       there rather than dropping them on the dashboard. */
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }
  return <>{children}</>;
}

function HomeRoute() {
  const { account } = useSession();
  return account?.role === "hr" ? <HrHome /> : <CeoHome />;
}

/* The shell adapts to the viewport: a fixed bottom bar on a phone, a
   persistent sidebar on a desktop. Both are always in the DOM so a resize
   swaps the navigation without a remount. */
function Shell({ children }: { children: React.ReactNode }) {
  const { account } = useSession();
  const location = useLocation();
  const title =
    pageTitles[location.pathname] ??
    (location.pathname.startsWith("/people/") ? "Employee record" : "The CEO's App");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div className="shell">
      <div className="shell-desktop">
        <SideNav />
        <div className="shell-main">
          <TopBar title={title} subtitle={account?.workspace} />
          <main id="main">{children}</main>
          <div className="desktop-only-pad" aria-hidden="true" />
        </div>
      </div>
      <div className="shell-mobile">
        <TopBar title={title} subtitle={account?.workspace} />
        <main id="main">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}

function NotFound() {
  return (
    <div className="page">
      <div className="empty">
        <p className="card-title">This screen does not exist</p>
        <p className="caption">The link may be out of date.</p>
        <a className="btn btn-secondary btn-sm" href="/">
          Back to the dashboard
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SessionProvider>
      <WorkspaceProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/mfa" element={<Mfa />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route
              path="/*"
              element={
                <RequireAuth>
                  <Shell>
                    <Routes>
                      <Route path="/" element={<HomeRoute />} />
                      <Route path="/people" element={<People />} />
                      <Route path="/people/new" element={<AddEmployee />} />
                      <Route path="/people/:id" element={<EmployeeProfile />} />
                      <Route
                        path="/people/:id/history"
                        element={<EmploymentHistory />}
                      />
                      <Route path="/leave" element={<Leave />} />
                      <Route path="/leave/calendar" element={<LeaveCalendarPage />} />
                      <Route path="/map" element={<WorkforceMap />} />
                      <Route path="/reports" element={<Reports />} />
                      <Route path="/reports/:id" element={<DepartmentReportDetail />} />
                      <Route path="/recruitment" element={<Recruitment />} />
                      <Route path="/records" element={<Records />} />
                      <Route path="/archive" element={<Archive />} />
                      <Route path="/salary" element={<Salary />} />
                      <Route path="/alerts" element={<Alerts />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Shell>
                </RequireAuth>
              }
            />
          </Routes>
          <Toaster
            position="top-center"
            richColors
            toastOptions={{ duration: 3200 }}
          />
        </BrowserRouter>
      </WorkspaceProvider>
    </SessionProvider>
  );
}

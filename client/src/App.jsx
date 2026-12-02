import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Shell from "./components/Shell";
import AuthPage from "./pages/AuthPage";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Stores = lazy(() => import("./pages/Stores"));
const Users = lazy(() => import("./pages/Users"));
const Account = lazy(() => import("./pages/Account"));
const OwnerAddStore = lazy(() => import("./pages/OwnerAddStore"));

function Gate({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Loading RateWise...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function Home() {
  const { user } = useAuth();
  const destination =
    user.role === "ADMIN"
      ? "/admin"
      : user.role === "STORE_OWNER"
        ? "/owner"
        : "/explore";

  return <Navigate to={destination} replace />;
}

function StoreDirectory() {
  const { user } = useAuth();
  return <Stores admin={user.role === "ADMIN"} />;
}

export default function App() {
  return (
    <Suspense fallback={<div className="loading">Loading RateWise...</div>}>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage register />} />
        <Route
          path="/"
          element={
            <Gate>
              <Shell />
            </Gate>
          }
        >
          <Route index element={<Home />} />
          <Route
            path="admin"
            element={
              <Gate roles={["ADMIN"]}>
                <Dashboard />
              </Gate>
            }
          />
          <Route
            path="users"
            element={
              <Gate roles={["ADMIN"]}>
                <Users />
              </Gate>
            }
          />
          <Route
            path="stores"
            element={
              <Gate roles={["ADMIN", "STORE_OWNER"]}>
                <StoreDirectory />
              </Gate>
            }
          />
          <Route
            path="explore"
            element={
              <Gate roles={["USER"]}>
                <Stores />
              </Gate>
            }
          />
          <Route
            path="ratings"
            element={
              <Gate roles={["USER"]}>
                <Stores mine />
              </Gate>
            }
          />
          <Route
            path="owner"
            element={
              <Gate roles={["STORE_OWNER"]}>
                <Dashboard owner />
              </Gate>
            }
          />
          <Route
            path="owner/stores/new"
            element={
              <Gate roles={["STORE_OWNER"]}>
                <OwnerAddStore />
              </Gate>
            }
          />
          <Route
            path="profile"
            element={
              <Gate>
                <Account />
              </Gate>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

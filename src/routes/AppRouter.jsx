import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { GuestOnly, RequireAuth } from "../auth/RouteGuards";

const Dashboard = lazy(() => import("../pages/Dashboard"));
const Transactions = lazy(() => import("../pages/Transactions"));
const Analytics = lazy(() => import("../pages/Analytics"));
const Categories = lazy(() => import("../pages/Categories"));
const Budget = lazy(() => import("../pages/Budget"));
const Settings = lazy(() => import("../pages/Settings"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Login = lazy(() =>
  import("../pages/auth/AuthPages").then((module) => ({
    default: module.Login,
  })),
);
const Register = lazy(() =>
  import("../pages/auth/AuthPages").then((module) => ({
    default: module.Register,
  })),
);

function PageLoader() {
  return (
    <div
      className="grid min-h-[40vh] place-items-center"
      role="status"
      aria-label="Loading page"
    >
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
    </div>
  );
}

function loadPage(element) {
  return <Suspense fallback={<PageLoader />}>{element}</Suspense>;
}

const router = createBrowserRouter([
  { path: "/login", element: <GuestOnly>{loadPage(<Login />)}</GuestOnly> },
  {
    path: "/register",
    element: <GuestOnly>{loadPage(<Register />)}</GuestOnly>,
  },
  {
    path: "/",
    element: (
      <RequireAuth>
        <DashboardLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: loadPage(<Dashboard />) },
      { path: "transactions", element: loadPage(<Transactions />) },
      { path: "analytics", element: loadPage(<Analytics />) },
      { path: "categories", element: loadPage(<Categories />) },
      { path: "budget", element: loadPage(<Budget />) },
      { path: "settings", element: loadPage(<Settings />) },
    ],
  },
  { path: "*", element: loadPage(<NotFound />) },
]);

export default router;

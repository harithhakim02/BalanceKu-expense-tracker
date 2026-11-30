import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import BottomNavigation from "../components/layout/BottomNavigation";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <Sidebar />
      <div className="min-h-screen min-w-0 pb-20 lg:ml-[240px] lg:pb-0">
        <Topbar />
        <main className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <Outlet />
        </main>
      </div>
      <BottomNavigation />
    </div>
  );
}

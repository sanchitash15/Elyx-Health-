import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Layout() {
  return (
    <div className="flex h-screen">
      {/* Sidebar always visible */}
      <Sidebar />

      {/* Main content area */}
      <main className="flex-1 p-4 overflow-y-auto bg-gray-50">
        <Outlet /> {/* ✅ This renders the child route like Dashboard, Profile, etc. */}
      </main>
    </div>
  );
}

// src/components/Sidebar.jsx
import { NavLink, useLocation } from "react-router-dom";
import {
  Activity,
  MessageCircle,
  User,
  Bell,
  Settings,
  Heart,
} from "lucide-react";

const mainItems = [
  { title: "Dashboard", url: "/", icon: Activity },
  { title: "Profile", url: "/profile", icon: User },
  { title: "Communications", url: "/timeline", icon: MessageCircle }, // ✅ /timeline route
];

const systemItems = [
  { title: "Notifications", url: "/notifications", icon: Bell },
  { title: "Settings", url: "/settings", icon: Settings },
];

export default function Sidebar() {
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path) => currentPath === path;
  const navClass = (path) =>
    isActive(path)
      ? "flex items-center gap-2 px-3 py-2 rounded-md bg-blue-100 text-blue-600 font-medium"
      : "flex items-center gap-2 px-3 py-2 rounded-md text-gray-600 hover:bg-gray-100 hover:text-gray-900";

  return (
    <aside className="w-64 h-screen border-r bg-white flex flex-col fixed">
      {/* Header */}
      <div className="p-4 border-b flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
          <Heart className="w-4 h-4 text-white" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-800">Elyx Health</h2>
          <p className="text-xs text-gray-500">Personal Health Platform</p>
        </div>
      </div>

      {/* Nav Groups */}
      <div className="flex-1 overflow-y-auto p-2 space-y-6">
        {/* Main */}
        <div>
          <p className="px-3 mb-2 text-xs font-semibold text-gray-400 uppercase">
            Main
          </p>
          <div className="space-y-1">
            {mainItems.map((item) => (
              <NavLink
                key={item.title}
                to={item.url}
                className={navClass(item.url)}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.title}</span>
              </NavLink>
            ))}
          </div>
        </div>

        {/* System */}
        <div>
          <p className="px-3 mb-2 text-xs font-semibold text-gray-400 uppercase">
            System
          </p>
          <div className="space-y-1">
            {systemItems.map((item) => (
              <NavLink
                key={item.title}
                to={item.url}
                className={navClass(item.url)}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.title}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}


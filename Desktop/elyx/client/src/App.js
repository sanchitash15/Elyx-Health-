import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import DashboardPage from "./pages/dashboard";
import ProfilePage from "./pages/profilePage";
import NotFound from "./pages/PageNotFound";
import { ChatTimelinePage } from "./pages/chatTimeline"; // ✅ fixed import

function App() {
  return (
    <Router>
      <div className="flex min-h-screen">
        {/* Sidebar (fixed width) */}
        <div className="w-64 bg-white shadow-md fixed h-full">
          <Sidebar />
        </div>

        {/* Main Content (shifted right to avoid overlay) */}
        <div className="flex-1 ml-64 p-6 bg-gray-100 min-h-screen">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/timeline" element={<ChatTimelinePage />} />
             <Route path="/notifications" element={<NotFound />} />
              <Route path="/settings" element={<NotFound />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
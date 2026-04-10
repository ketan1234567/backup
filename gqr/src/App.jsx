import { Routes, Route } from "react-router-dom";
import EntryFlow from "./pages/EntryFlow";
import ScanPage from "./pages/ScanPage";
import Dashboard from "./VolunteerView/Dashboard"
import AdminDashboard from "./VolunteerView/AdminDashboard"
import AdminLogin from "./VolunteerView/AdminLogin"

function App() {
  return (
    <Routes>
      {/* Fullscreen route */}
      
      {/* <Route path="/VolunteerDashboard" element={<Dashboard />} /> */}
      {/* <Route path="/VolunteerDashboard" element={<AdminDashboard />} /> */}
      {/* <Route path="/volunteerDashboard/:token?" element={<AdminDashboard />} /> */}
     <Route path="/volunteerDashboard" element={<AdminDashboard />} />

      {/* Wrapped routes */}
      <Route
        path="*"
        element={
          <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="w-full max-w-xl bg-black min-h-screen">
              <Routes>
                <Route path="/" element={<EntryFlow />} />
                <Route path="/scan" element={<ScanPage />} />
                 <Route path="/Adlogin" element={<AdminLogin />} />
              </Routes>
            </div>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
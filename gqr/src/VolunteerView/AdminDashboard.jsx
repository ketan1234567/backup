import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  FileBarChart,
  LogOut,
  QrCode,
  Database,
  Sliders,
  Check,
} from "lucide-react";
import ScannerTab from "../components/ScannerTab";
import ManualEntryTab from "../components/ManualEntryTab";
import ReportsTab from "../components/ReportsTab";
import EmployeesTab from "../components/EmployeesTab";
import socket from "../components/utils/socket";
import { useParams } from "react-router-dom";
import VerificationModal from "../components/VerificationModal";
import { useSearchParams } from "react-router-dom";

import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";

 

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("scanner");
  const [stats, setStats] = useState({
    totalExpected: 0,
    entered: 0,
    remaining: 0,
    adminApprovedLog: 0,
  });

  const [showModal, setShowModal] = useState(false);
  const [scannedToken, setScannedToken] = useState(null);
  const [searchParams] = useSearchParams();
  const qrToken = searchParams.get("token");
  const sessionId = searchParams.get("session");
  const [adminName, setAdminEmail] = useState("");
  const [adminRole, setAdminRole] = useState("");
  const adminToken = localStorage.getItem("adminToken");


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect( () => {

 
    if(!adminRole)return;

    const fetchStats=async()=>{
      const response = await fetch(
              
              `${API_BASE_URL}/public/get-stats`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  gate: adminRole 
                }),
              },
            );

            const data = await response.json();

            console.log(data);

      setStats({
          totalExpected: data.data.approved_entries,
          entered: data.data.gate_entries,
          remaining: data.data.denied_entries,
          adminApprovedLog: 60,
        })

    }
    
       fetchStats();

  // 👉 Then call every 5 seconds
  const interval = setInterval(fetchStats, 2000);

  // 👉 Cleanup (VERY IMPORTANT)
  return () => clearInterval(interval);


     
  },[adminRole])


  useEffect(() => {
    if (qrToken && sessionId) {
      setScannedToken(qrToken);
      setShowModal(true);
    }
  }, [qrToken, sessionId]);

  const handleModalClose = (success, error) => {
    setShowModal(false);
    setScannedToken(null);

    // ✅ Remove token from URL
    window.history.replaceState({}, document.title, "/volunteerDashboard");
  };

  const getEmailFromToken = (token) => {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.email;
    } catch (error) {
      return null;
    }
  };
  const getRoleFromToken = (token) => {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.role;
    } catch (error) {
      return null;
    }
  };

  

  useEffect(() => {
    if (!adminToken) {
      navigate("/Adlogin");
      return;
    }

    const email = getEmailFromToken(adminToken);
    const role = getRoleFromToken(adminToken);
    setAdminEmail(email);
    setAdminRole(role);
  }, [adminToken, navigate]);

  const handleLogout = () => {
    
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminName");
    navigate("/Adlogin");
  };


  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Sidebar */}
      <div className="w-full md:w-72 bg-card border-r border-border flex flex-col shadow-2xl z-10">
        <div className="p-6 border-b border-border bg-muted/20">
          <div className="flex items-center gap-3 mb-1">
            <div className="flex justify-center py-4">
              <img
                src="/assets/ondirect-logo.png"
                alt="ONDIRECT"
                className="w-44 sm:w-52 object-contain brightness-110"
              />
            </div>
          </div>
           <p className="text-muted-foreground text-sm font-medium">
            Welcome,{" "}
            <span className="text-foreground">
              {adminName} | {adminRole}
            </span>
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-4">
          <Button
            variant={activeTab === "scanner" ? "default" : "ghost"}
            onClick={() => setActiveTab("scanner")}
            className={`w-full justify-start gap-3 h-12 text-base ${activeTab === "scanner" ? "shadow-md shadow-primary/20 bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <QrCode className="w-5 h-5" />
            Live Scanner
          </Button>
          <Button
            variant={activeTab === "manual" ? "default" : "ghost"}
            onClick={() => setActiveTab("manual")}
            className={`w-full justify-start gap-3 h-12 text-base ${activeTab === "manual" ? "shadow-md shadow-primary/20 bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Users className="w-5 h-5" />
            Generate Code
          </Button>

          <Button
            variant={activeTab === "reports" ? "default" : "ghost"}
            onClick={() => setActiveTab("reports")}
            className={`w-full justify-start gap-3 h-12 text-base ${activeTab === "reports" ? "shadow-md shadow-primary/20 bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <FileBarChart className="w-5 h-5" />
            Report
          </Button>
        </nav>

        <div className="p-4 border-t border-border bg-muted/10">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start gap-3 h-12 text-destructive hover:text-destructive hover:bg-destructive/10 text-base"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto bg-background/95 flex flex-col">
        {/* Real-time Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 shrink-0">
          <StatCard
            title="Total Approved Entry"
            value={stats.totalExpected}
            color="bg-primary"
          />
          <StatCard
            title="Entry From Your Gate"
            value={stats.entered}
            color="bg-secondary"
          />
          <StatCard
            title="Denied Entry"
            value={stats.remaining}
            color="bg-accent"
          />
        </div>

        {/* Tab Content */}
        <Card className="shadow-2xl border-border bg-card min-h-[500px] flex flex-col overflow-hidden">
          {activeTab === "scanner" && <ScannerTab />}
          {activeTab === "manual" && <ManualEntryTab adminRole={adminRole} />}
          {activeTab === "reports" && <ReportsTab />}
          {activeTab === "employees" && <EmployeesTab />}
        </Card>
      </div>
      {showModal && scannedToken && (
        <VerificationModal
          adminRole={adminRole}
          token={scannedToken}
          sessionId={sessionId}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

function StatCard({ title, value, color }) {
  const indicatorClass =
    color.split(" ").find((c) => c.startsWith("bg-")) || "bg-primary";

  return (
    <Card className="shadow-sm border-border bg-card transition-all hover:shadow-md hover:-translate-y-0.5">
      <CardContent className="p-4 flex items-center gap-4">
        <div
          className={`w-1.5 h-10 rounded-full ${indicatorClass} shadow-sm shrink-0`}
        />
        <div className="flex flex-col justify-center">
          <p className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase mb-1">
            {title}
          </p>
          <p className="text-2xl font-black text-foreground leading-none tracking-tight">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

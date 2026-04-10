import React, { useEffect, useState } from "react";
import "./Dashboard.css";
import LiveClock from "../components/ui/LiveClock";
import QRScanner from "../components/QRScanner";

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, entered: 0 });
  const [gateCode, setGateCode] = useState("");
  const [viewMode, setViewMode] = useState("code");
  const [scanStatus, setScanStatus] = useState(null); // success / error
  const [showPopup, setShowPopup] = useState(false);
  const [message, setMessage] = useState("");

  // 📊 Fetch stats
  const fetchStats = async () => {
    const res = await fetch("http://localhost:3000/api/dashboard/stats");
    setStats(await res.json());
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // 🎟️ Generate Code
  const generateCode = async () => {
    const res = await fetch("http://localhost:3000/api/gate/generate-number");
    const data = await res.json();
    setGateCode(data.number);
  };

  // 📷 HANDLE QR SCAN
  const handleScan = async (qrData) => {
    try {
      const res = await fetch("http://localhost:3000/api/entry/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: qrData }),
      });

      const data = await res.json();

      if (res.ok) {
        setScanStatus("success");
        setMessage("Entry Approved ✅");
        playSound("success");
      } else {
        setScanStatus("error");
        setMessage(data.message || "Entry Denied ❌");
        playSound("error");
      }

      setShowPopup(true);
      fetchStats();

      setTimeout(() => {
        setShowPopup(false);
        setScanStatus(null);
      }, 2000);
    } catch (err) {
      console.error(err);
    }
  };

  // 🔊 SOUND
  const playSound = (type) => {
    const audio = new Audio(
      type === "success" ? "/sounds/success.mp3" : "/sounds/error.mp3"
    );
    audio.play();
  };

  return (
    <div className="dash-layout">

      {/* HEADER */}
      <div className="main-light">
        <div className="flex justify-between mb-6">
          <h2 className="title">🎉 RNR Control Panel</h2>
          <LiveClock />
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="card-light">
            <p>Total Guests</p>
            <h1>{stats.total}</h1>
          </div>

          <div className="card-light">
            <p>Entered</p>
            <h1>{stats.entered}</h1>
          </div>
        </div>

        {/* TOGGLE */}
        <div className="toggle-pill">
          <button
            className={viewMode === "code" ? "active" : ""}
            onClick={() => setViewMode("code")}
          >
            🎟️ Code
          </button>

          <button
            className={viewMode === "qr" ? "active" : ""}
            onClick={() => setViewMode("qr")}
          >
            📱 QR
          </button>
        </div>

        {/* CONTENT */}
        {viewMode === "code" ? (
          <div className="panel-light">
            <h3>Gate Code</h3>
            <h1 className="code">{gateCode || "----"}</h1>

            <button className="primary-btn" onClick={generateCode}>
              Generate Code
            </button>
          </div>
        ) : (
          <div className={`panel-light ${scanStatus}`}>
            <h3>Scan QR</h3>
            <QRScanner onScan={handleScan} />
          </div>
        )}
      </div>

      {/* 🔥 POPUP */}
      {showPopup && (
        <div className={`popup ${scanStatus}`}>
          <div className="popup-content">
            <h2>{message}</h2>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
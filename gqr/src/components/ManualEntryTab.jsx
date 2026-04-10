import { useState, useEffect } from "react";
import axios from "axios";
import { AlertCircle, CheckCircle2, Copy, RefreshCw } from "lucide-react";

import { Button } from "../components/ui/button";
import socket from "../components/utils/socket";

const API_URL = `http://${window.location.hostname}:5000/api`;

export default function ManualEntryTab({ adminRole }) {
  /**/
  const [showModal, setShowModal] = useState(false);
  const [empData, SetEmpData] = useState(null);

  const [generatedCode, setGeneratedCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showButton, setShowButton] = useState(true);
  const [timer, setTimer] = useState(0);
  const adminToken = localStorage.getItem("adminToken");
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const PHOTO_URL = import.meta.env.VITE_PHOTO_URL;
  const [sessionId] = useState(Math.random().toString(36).substring(2, 8));

  // 🎲 Generate Random Code

  const fetchGatePassCode = async () => {
    try {
      setError("");
      setMessage("");

      const { data } = await axios.get(
        // "http://localhost:3232/api/public/get-gate-pass",
        `${API_BASE_URL}/public/get-gate-pass`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        },
      );

      const code = data?.code || data?.gate_pass_code;

      if (code) {
        setGeneratedCode(code);

        // 🚀 Start 30 sec timer
        setShowButton(false);
        setTimer(30);
      } else {
        setError("Invalid response from API");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch gate pass code");
    }
  };

  useEffect(() => {
    if (!sessionId) return;

    console.log("JKU*JI", socket);

    socket.emit("new-attendance-entry", sessionId);

    const handleApproved = (data) => {
      if (data?.session !== sessionId) return;
    };

    socket.emit("join-room", {
      room: adminRole, // or sessionId
    });

    const handleNewEntry = (data) => {
      console.log("📡 Received:", data);

      //alert("Handle new entry");
      // 👉 open modal / update UI here
      SetEmpData(data.data);
      setShowModal(true);
    };

    socket.on("approved", handleApproved);
    socket.on("new-entry", handleNewEntry);

    return () => {
      socket.off("approved", handleApproved);
      socket.off("new-entry", handleNewEntry);
    };
  }, [sessionId]);

  useEffect(() => {
    let interval;

    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0 && !showButton) {
      // ⏳ After 30 sec
      setGeneratedCode(""); // clear code
      setShowButton(true); // show button again
    }

    return () => clearInterval(interval);
  }, [timer, showButton]);

  // 📋 Copy Code
  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCode);
    setMessage("Code copied!");
    setTimeout(() => setMessage(""), 2000);
  };

  // ✅ Manual Entry API
  const handleEntryStatus = async (status) => {
    try {
      // const res = await fetch("http://localhost:3232/api/public/EntryStatus", {
      const res = await fetch(`${API_BASE_URL}/public/EntryStatus`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emp_id: empData?.emp_id, // ✅ IMPORTANT
          status: status, // verified / declined
          Entry_gate_no: adminRole,
        }),
      });

      const data = await res.json();

      console.log("API Response:", data);

      if (data.success) {
        setGeneratedCode("");
        setShowButton(true);
        setShowModal(false);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 bg-background text-foreground h-full flex flex-col">
      <div className="max-w-2xl mx-auto w-full">
        {/* Header */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Generate Code</h2>
          <p className="text-muted-foreground">{/* Generate Code. */}</p>
        </div>
        {/* Messages */}
        {message && (
          <div className="mb-6 p-4 bg-secondary/10 text-secondary border border-secondary/20 rounded-xl flex items-center gap-3 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="font-medium">{message}</span>
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl flex items-center gap-3 animate-in fade-in">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}
        {/* 🎲 Code Generator Card */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-md text-center space-y-6">
          <h3 className="text-lg font-semibold">Generate Entry Code</h3>
          {/* Code Display */}
          <div className="text-4xl font-mono tracking-widest font-bold bg-muted py-5 rounded-xl border border-border shadow-inner">
            {generatedCode}
          </div>

          {/* <Button
            onClick={(e) => { e.preventDefault(); alert(sessionId);setShowModal(true); socket.emit("test-gate-entry", sessionId); }}
            className="gap-2 bg-primary text-primary-foreground"
          >Test Button</Button> */}

          {/* Actions */}
          <div className="flex justify-center gap-3 flex-wrap">
            {showButton ? (
              <Button
                onClick={fetchGatePassCode}
                className="gap-2 bg-primary text-primary-foreground"
              >
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                Please wait {timer}s...
              </p>
            )}
          </div>

          {/* Modal Start */}
          {showModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50 animate-in fade-in">
              <div className="relative bg-white/90 backdrop-blur-xl border border-white/30 rounded-3xl shadow-2xl w-[520px] max-w-[95%] p-0 overflow-hidden animate-in zoom-in-95 duration-300">
                {/* Top Gradient Header */}
                <div className="bg-gradient-to-r from-red-500 via-red-500 to-pink-500 p-6 text-white text-center">
                  <h2 className="text-2xl font-bold tracking-wide">
                    Gate Entry Request
                  </h2>
                  <p className="text-sm opacity-90">
                    Verify employee entry details
                  </p>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                  {empData && (
                    <div className="bg-white rounded-2xl p-5 shadow-inner border">
                      {/* Profile */}
                      <div className="flex flex-col items-center mb-5">
                        <img
                          src={`${PHOTO_URL}/${empData.photo}`}
                          alt="Employee"
                          className="w-30 h-30 rounded-full border-4 border-white shadow-lg object-cover"
                        />
                        <h3 className="mt-3 text-lg font-semibold">
                          {empData.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          Employee ID: {empData.emp_id}
                        </p>
                      </div>

                      {/* Info */}
                      <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                        <div className="text-gray-500">Gate Code</div>
                        <div className="font-semibold text-right">
                          {empData.data?.result?.gate_code}
                        </div>

                        <div className="text-gray-500">Gate Role</div>
                        <div className="font-semibold text-right">
                          {empData.data?.result?.gate_role}
                        </div>

                        {/* <div className="text-gray-500">Status</div>
                        <div className="text-right">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              empData.data?.result?.status === "entered"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {empData.data?.result?.status || "N/A"}
                          </span>
                        </div> */}

                        <div className="text-gray-500">Entry Time</div>
                        <div className="font-semibold text-right">
                          {new Date(
                            empData.data?.result?.entry_time,
                          ).toLocaleString()}
                        </div>
                        {/* 
                        <div className="text-gray-500">Verification</div>
                        <div className="font-semibold text-right text-blue-600">
                          {empData.data?.message}
                        </div> */}
                      </div>
                    </div>
                  )}

                  {/* Confirmation Text */}
                  <p className="text-center text-gray-600 text-sm">
                    Do you want to approve this entry?
                  </p>

                  {/* Buttons */}
                  <div className="flex justify-center gap-4 pt-2">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleEntryStatus("declined");
                      }}
                      className="px-5 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      Deny
                    </button>

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleEntryStatus("verified");
                      }}
                      className="px-5 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      Approve
                    </button>
                  </div>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setShowModal(false)}
                  className="absolute top-4 right-4 text-white bg-white/20 hover:bg-white/30 rounded-full p-2 transition"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Modal End */}
        </div>
      </div>
    </div>
  );
}

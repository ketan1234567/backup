import QRCode from "react-qr-code";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import socket from "./utils/socket";

export default function QrPassStep({ employee, onScanned, totalTime = 300 }) {
  console.log("qr_pass_data", employee);

  const [time, setTime] = useState(new Date());
  const [remaining, setRemaining] = useState(totalTime);
  const [expired, setExpired] = useState(false);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const ADMIN_DASHBOARD_URL = import.meta.env.VITE_ADMIN_DASHBOARD_URL;


  // ✅ NEW STATES
  const [token, setToken] = useState("");
  const [loadingToken, setLoadingToken] = useState(true);

  const [sessionId] = useState(Math.random().toString(36).substring(2, 8));

  // ✅ Generate Token from API
  useEffect(() => {
    const generateToken = async () => {
      try {
        const res = await fetch(
          // "http://localhost:3232/api/public/generate-qr",
          `${API_BASE_URL}/public/generate-qr`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              emp_id: employee.emp_id,
            }),
          },
        );

        const data = await res.json();

        if (data.success) {
          setToken(data.token);
        } else {
          console.error("Token error:", data.message);
        }
      } catch (err) {
        console.error("API error:", err);
      } finally {
        setLoadingToken(false);
      }
    };

    if (employee?.emp_id) {
      generateToken();
    }
  }, [employee]);

  // ⏳ Expiry logic
  useEffect(() => {
    if (remaining === 0) {
      setExpired(true);

      setTimeout(() => {
        window.location.reload();
      }, 2000);
    }
  }, [remaining]);

  // ⏱ Live clock
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // ⏳ Countdown
  useEffect(() => {
    if (remaining <= 0) return;

    const timer = setInterval(() => {
      setRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [remaining]);

  // ⏱ Format time
  const formatTime = () => {
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // 🎨 Color logic
  const getRingColor = () => {
    const percent = remaining / totalTime;

    if (percent <= 0.1) return "#ef4444";
    if (percent <= 0.3) return "#f59e0b";
    return "#22c55e";
  };

  const ringColor = getRingColor();

  const progress = remaining / totalTime;

  // 🔌 WebSocket
  useEffect(() => {
    if (!sessionId) return;

    socket.emit("join-session", sessionId);
    console.log("USER joined session:", sessionId);

    const handleApproved = (data) => {
      if (data?.session !== sessionId) return;
      onScanned(employee);
    };

    socket.on("approved", handleApproved);

    return () => {
      socket.off("approved", handleApproved);
    };
  }, [sessionId, employee, onScanned]);

  return (
    <div className="w-full max-w-sm text-center space-y-6">
      {/* Header */}
      <h2 className="text-xl font-semibold text-green-400 m-0">Entry Pass</h2>

      {/* Expired Overlay */}
      {expired && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-xl z-20">
          <p className="text-red-500 text-lg font-semibold">Session Expired</p>
        </div>
      )}

      {/* QR + Timer */}
      <div className="relative w-72 h-72 mx-auto flex items-center justify-center">
        {/* Border */}
        <svg className="absolute w-full h-full" viewBox="0 0 120 120">
          <rect
            x="10"
            y="10"
            width="100"
            height="100"
            rx="12"
            stroke="rgba(34,197,94,0.2)"
            strokeWidth="4"
            fill="transparent"
          />

          <motion.rect
            x="10"
            y="10"
            width="100"
            height="100"
            rx="12"
            stroke={ringColor}
            strokeWidth="4"
            fill="transparent"
            strokeDasharray={400}
            strokeDashoffset={400 * (1 - progress)}
            strokeLinecap="round"
            animate={{
              strokeDashoffset: 400 * (1 - progress),
              stroke: ringColor,
            }}
          />
        </svg>

        {/* ✅ QR Code */}
        <div className="bg-white p-4 rounded-xl z-10 relative flex items-center justify-center">
          {loadingToken ? (
            <p className="text-sm text-gray-500">Generating QR...</p>
          ) : token ? (
            <>
              <QRCode
                value={`${ADMIN_DASHBOARD_URL}/volunteerDashboard?token=${token}&session=${sessionId}`}
                // value={`http://192.168.16.253:5174/volunteerDashboard/${token}`}
                size={180}
                level="H"
              />

              {/* Logo */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-white p-1.5 rounded-lg shadow-md">
                  <img
                    src="/assets/Kings-logo.png"
                    alt="Company Logo"
                    className="w-10 h-10 object-contain" // ⚠️ reduced size
                  />
                </div>
              </div>
            </>
          ) : (
            <p className="text-red-500 text-sm">Failed to generate QR</p>
          )}
        </div>
      </div>

      {/* Timer */}
      <motion.p
        className="font-semibold text-2xl"
        style={{ color: ringColor }}
        animate={remaining <= 30 ? { scale: [1, 1.1, 1] } : { scale: 1 }}
        transition={{
          duration: 0.6,
          repeat: remaining <= 30 ? Infinity : 0,
        }}
      >
        {formatTime()}
      </motion.p>

      {/* Info */}
      {/* <div className="text-sm text-red-400">
        <p>Live: {time.toLocaleTimeString()}</p>
        <p className="text-xs text-gray-400">Session: {sessionId}</p>
      </div> */}

      {/* Test Button */}
      {/* <button
        onClick={() => onScanned(employee)}
        className="mt-4 text-sm text-green-400 underline"
      >
        Simulate Scan
      </button> */}
    </div>
  );
}

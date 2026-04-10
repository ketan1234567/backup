import QRCode from "react-qr-code";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

import socket from "./utils/socket";

export default function QrPassStep({ employee, onScanned, totalTime = 300 }) {
    console.log("qr_pass_data",employee); 
    const [time, setTime] = useState(new Date());
    const [remaining, setRemaining] = useState(totalTime);
    const [expired, setExpired] = useState(false);

    const [generatedAt] = useState(new Date().toISOString());

    const [sessionId] = useState(
        Math.random().toString(36).substring(2, 8)
    );

    useEffect(() => {
        if (remaining === 0) {
            setExpired(true);

            setTimeout(() => {
                window.location.reload(); // or setStep(1)
            }, 2000);
        }
    }, [remaining]);


    // live clock
    useEffect(() => {
        const interval = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // countdown timer
    useEffect(() => {
        if (remaining <= 0) return;

        const timer = setInterval(() => {
            setRemaining((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [remaining]);

    // format mm:ss
    const formatTime = () => {
        const m = Math.floor(remaining / 60);
        const s = remaining % 60;
        return `${m}:${s.toString().padStart(2, "0")}`;
    };

    const getRingColor = () => {
        const percent = remaining / totalTime;

        if (percent <= 0.1) return "#ef4444"; // last 10% → red
        if (percent <= 0.3) return "#f59e0b"; // last 30% → orange
        return "#22c55e"; // rest → green
    };

    const ringColor = getRingColor();

    // circle math
    const radius = 50;
    const circumference = 2 * Math.PI * radius;

    const progress = remaining / totalTime;
    const strokeDashoffset = circumference * (1 - progress);

    const qrData = `${window.location.origin}/scan?session=${sessionId}&id=${employee.id}`;

    // WebSocket Setup

    useEffect(() => {
        if (!sessionId) return;

        console.log("Joining session:", sessionId);

        socket.emit("join-session", sessionId);

        const handleApproved = (data) => {
            console.log("✅ Approved event received:", data);

            // extra safety check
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
            <h2 className="text-xl font-semibold text-green-400 m-0">
                Entry Pass
            </h2>

            {expired && (
                <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-xl z-20">
                    <p className="text-red-500 text-lg font-semibold">
                        Session Expired
                    </p>
                </div>
            )}

            {/* QR + Timer */}
            <div className="relative w-72 h-72 mx-auto flex items-center justify-center">

                {/* Square Timer Border */}
                <svg
                    className="absolute w-full h-full"
                    viewBox="0 0 120 120"
                >
                    {/* Background Border */}
                    <rect
                        x="10"
                        y="10"
                        width="100"
                        height="100"
                        rx="12"
                        ry="12"
                        stroke="rgba(34,197,94,0.2)"
                        strokeWidth="4"
                        fill="transparent"
                    />

                    {/* Progress Border */}
                    <motion.rect
                        x="10"
                        y="10"
                        width="100"
                        height="100"
                        rx="12"
                        ry="12"
                        stroke={ringColor}
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray={400} // perimeter
                        strokeDashoffset={400 * (1 - progress)}
                        strokeLinecap="round"
                        animate={{
                            strokeDashoffset: 400 * (1 - progress),
                            stroke: ringColor,
                        }}
                        transition={{ duration: 0.5, ease: "linear" }}
                        style={{
                            filter:
                                remaining <= 30
                                    ? "drop-shadow(0 0 6px #ef4444)"
                                    : `drop-shadow(0 0 4px ${ringColor})`,
                        }}
                    />
                </svg>

                {/* QR Code */}
                <div className="bg-white p-4 rounded-xl z-10">

                    <QRCode value={employee.emp_id} size={180} />
                </div>

            </div>

            {/* Timer Text */}
            <motion.p
                className="font-semibold text-2xl"
                style={{ color: ringColor }}
                animate={
                    remaining <= 30
                        ? { scale: [1, 1.1, 1] }
                        : { scale: 1 }
                }
                transition={{
                    duration: 0.6,
                    repeat: remaining <= 30 ? Infinity : 0,
                }}
            >
                {formatTime()}
            </motion.p>

            {/* Live Info */}
            <div className="text-sm text-red-400">
                <p>Live: {time.toLocaleTimeString()}</p>
                <p className="text-xs text-gray-400">
                    Session: {sessionId}
                </p>
            </div>

            {/* Simulate Scan */}
            <button
                onClick={() => onScanned(employee)}
                className="mt-4 text-sm text-green-400 underline"
            >
                Simulate Scan
            </button>

        </div>
    );
}
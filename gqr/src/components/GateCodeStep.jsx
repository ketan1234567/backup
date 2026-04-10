import { useRef, useState, useEffect } from "react";
import GlowButton from "./ui/GlowButton";
import socket from "./utils/socket";

export default function GateCodeStep({ employee, onNext }) {
  const [code, setCode] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const inputsRef = useRef([]);

  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < code.length - 1) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }

    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    const finalCode = code.join("");

    if (finalCode.length !== 4) {
      setError("Please enter 4-digit code");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(
        // "http://localhost:3232/api/public/verify-code",
        `${API_BASE_URL}/public/verify-code`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: finalCode,
            employeeId: employee.id,
          }),
        },
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setCode(["", "", "", ""]);

        // 🔥 Send to backend via socket
        socket.emit("new-attendance-entry", {
          ...employee,
          emp_id: employee.emp_id,
          entryTime: new Date().toLocaleTimeString(),
          data,
        });

        // 🔥 WAIT FOR ADMIN
        setWaiting(true);
      } else {
        alert(data.message || "Error");
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    } finally {
      setIsLoading(false);
    }
  };

  // 🔥 Listen for admin approval
  useEffect(() => {
    const handleStatus = (data) => {
      console.log("User received:", data);

      if (data.emp_id !== employee.emp_id) return;

      if (data.status === "verified") {
        onNext({
          ...employee,
          employeeId: employee.emp_id,
          entryTime: new Date().toLocaleTimeString(),
        });
      }

      if (data.status === "declined") {
        alert("Entry Denied ❌");
        setWaiting(false);
      }
    };

    socket.on("entry-status-updated", handleStatus);

    return () => {
      socket.off("entry-status-updated", handleStatus);
    };
  }, []);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  return (
    <div className="w-full max-w-sm text-center">
      <h2 className="text-xl font-semibold mb-8">Enter Gate Code</h2>

      <div className="flex justify-center gap-2 mb-8">
        {code.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputsRef.current[index] = el)}
            type="text"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(e.target.value, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            disabled={isLoading}
            className="w-12 h-14 text-center text-xl border border-red-500 bg-black text-white"
          />
        ))}
      </div>

      {error && <p className="text-red-400 mb-4">{error}</p>}

      <GlowButton onClick={handleSubmit} disabled={isLoading}>
        {isLoading ? "Verifying..." : "Validate Entry"}
      </GlowButton>

      {waiting && (
        <p className="text-yellow-400 mt-4">Waiting for admin approval...</p>
      )}
    </div>
  );
}

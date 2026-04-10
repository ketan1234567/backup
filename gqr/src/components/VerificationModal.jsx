import { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  User,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import socket from "../components/utils/socket";

export default function VerificationModal({
  token,
  sessionId,
  onClose,
  adminRole,
}) {
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const PHOTO_URL = import.meta.env.VITE_PHOTO_URL;

  // fetch(`${API_BASE_URL}/public/verify-qr-scan`, {

  useEffect(() => {
    const verifyQR = async () => {
      try {
        const res = await fetch(
          // "http://192.168.16.253:3232/api/public/verify-qr-scan",
          `${API_BASE_URL}/public/verify-qr-scan`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              token,
              gate_number: "Gate 1",
            }),
          },
        );

        const data = await res.json();

        if (data.success) {
          setEmployee(data.employee);
        } else {
          setError(data.message);
        }
      } catch (err) {
        setError("Server error");
      } finally {
        setLoading(false);
      }
    };

    if (token) verifyQR();
  }, [token]);

  const handleEntryStatus1 = async (status) => {
    try {
      const res = await fetch(
        // "http://192.168.16.253:3232/api/public/EntryStatus",
        `${API_BASE_URL}/public/EntryStatus`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            status,
            Entry_gate_no: adminRole,
          }),
        },
      );

      const data = await res.json();

      if (data.success) {
        onClose(status === "verified" ? "Success" : null, null);
      } else {
        onClose(null, data.message || "Failed");
      }
    } catch {
      onClose(null, "Server error");
    }
  };
  const handleEntryStatus = async (status) => {
    try {
      const res = await fetch(
        // "http://192.168.16.253:3232/api/public/EntryStatusQR",
        `${API_BASE_URL}/public/EntryStatusQR`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            status,
            Entry_gate_no:adminRole,
          }),
        },
      );

      const data = await res.json();

      if (data.success) {
        // ✅ 🔥 EMIT TO USER DEVICE

        if (status === "verified") {
          socket.emit("approved", {
            session: sessionId, // ✅ now correct
          });
          console.log("ADMIN approving session:", sessionId);
        }

        onClose(status === "verified" ? "Success" : null, null);
      } else {
        onClose(null, data.message || "Failed");
      }
    } catch {
      onClose(null, "Server error");
    }
  };
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ scale: 0.85, y: 40, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.85, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative w-full max-w-md mx-4 rounded-3xl overflow-hidden shadow-2xl border border-white/20 bg-white/90 backdrop-blur-xl"
        >
          {/* 🔷 Gradient Header */}
          <div className="bg-gradient-to-r from-red-500 via-red-500 to-pink-500 p-5 text-center text-white">
            <h2 className="text-xl font-bold tracking-wide">QR Verification</h2>
            <p className="text-sm opacity-90">Secure entry validation</p>
          </div>

          {/* Content */}
          <div className="p-6 text-center">
            {/* ⏳ LOADING */}
            {loading && (
              <div className="space-y-4">
                <Loader2 className="w-10 h-10 animate-spin mx-auto text-indigo-500" />
                <p className="text-gray-700 font-medium">Verifying QR...</p>
              </div>
            )}

            {/* ❌ ERROR */}
            {!loading && error && (
              <div className="space-y-4">
                <AlertTriangle className="text-red-500 mx-auto" size={42} />

                <h3 className="text-lg font-semibold text-gray-800">
                  Verification Failed
                </h3>

                <p className="text-gray-500 text-sm">{error}</p>

                <Button
                  onClick={() => onClose(null, error)}
                  className="w-full bg-red-500 hover:bg-red-600 text-white rounded-xl"
                >
                  Close
                </Button>
              </div>
            )}

            {/* ✅ SUCCESS */}
            {!loading && employee && (
              <div className="space-y-5">
                <CheckCircle
                  className="text-green-500 mx-auto drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]"
                  size={36}
                />

                <h3 className="text-lg font-bold text-gray-800">
                  Entry Verified
                </h3>

                {/* Employee Card */}
                <div className="bg-gray-50 border rounded-2xl p-5 shadow-inner">
                  <div className="flex flex-col items-center mb-4">
                    {employee.photo ? (
                      <img
                        src={`${PHOTO_URL}/${employee.photo}`}
                        alt="emp"
                        className="w-36 h-36 rounded-full object-cover border-4 border-white shadow-md"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
                        <User className="text-gray-600" />
                      </div>
                    )}

                    <p className="mt-3 font-semibold text-gray-800">
                      {employee.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      Emp ID: {employee.emp_id}
                    </p>
                  </div>

                  <div className="text-sm text-gray-600 space-y-1">
                    <p>{employee.department}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={() => handleEntryStatus("declined")}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-xl shadow-md"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Reject
                  </Button>

                  <Button
                    onClick={() => handleEntryStatus("verified")}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-md"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Approve
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* ❌ Close Button */}
          <button
            onClick={() => onClose(null, null)}
            className="absolute top-4 right-4 bg-white/30 hover:bg-white/50 text-gray-800 rounded-full p-2 transition"
          >
            ✕
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
    // <AnimatePresence>
    //   <motion.div
    //     className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
    //     initial={{ opacity: 0 }}
    //     animate={{ opacity: 1 }}
    //     exit={{ opacity: 0 }}
    //   >
    //     <motion.div
    //       initial={{ scale: 0.8, y: 40, opacity: 0 }}
    //       animate={{ scale: 1, y: 0, opacity: 1 }}
    //       exit={{ scale: 0.8, opacity: 0 }}
    //       transition={{ duration: 0.3 }}
    //       className="w-full max-w-md mx-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl p-6 text-center"
    //     >
    //       {/* ⏳ LOADING */}
    //       {loading && (
    //         <div className="space-y-4">
    //           <Loader2 className="w-10 h-10 animate-spin mx-auto text-blue-400" />
    //           <p className="text-white text-lg font-medium">Verifying QR...</p>
    //         </div>
    //       )}

    //       {/* ❌ ERROR */}
    //       {!loading && error && (
    //         <div className="space-y-4">
    //           <AlertTriangle className="text-red-500 mx-auto" size={42} />
    //           <h3 className="text-xl font-semibold text-white">
    //             Verification Failed
    //           </h3>
    //           <p className="text-gray-300">{error}</p>

    //           <Button
    //             onClick={() => onClose(null, error)}
    //             className="w-full bg-red-600 hover:bg-red-700 text-white"
    //           >
    //             Close
    //           </Button>
    //         </div>
    //       )}

    //       {/* ✅ SUCCESS */}
    //       {!loading && employee && (
    //         <div className="space-y-5">
    //           <CheckCircle
    //             className="text-green-400 mx-auto drop-shadow-[0_0_10px_rgba(34,197,94,0.6)]"
    //             size={48}
    //           />

    //           <h3 className="text-xl font-bold text-white">Entry Verified</h3>

    //           {/* Employee Card */}
    //           <div className="bg-white/10 border border-white/20 rounded-xl p-4 flex items-center gap-4">
    //             {employee.photo ? (
    //               <img
    //                 src={employee.photo}
    //                 alt="emp"
    //                 className="w-16 h-16 rounded-full object-cover border-2 border-green-400"
    //               />
    //             ) : (
    //               <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center">
    //                 <User className="text-white" />
    //               </div>
    //             )}

    //             <div className="text-left">
    //               <p className="text-white font-semibold">{employee.name}</p>
    //               <p className="text-sm text-gray-300">ID: {employee.emp_id}</p>
    //               <p className="text-sm text-gray-400">{employee.department}</p>
    //             </div>
    //           </div>

    //           {/* Actions */}
    //           <div className="flex gap-3">
    //             <Button
    //               onClick={() => handleEntryStatus("declined")}
    //               className="flex-1 bg-red-600 hover:bg-red-700 text-white gap-2"
    //             >
    //               <XCircle className="w-4 h-4" />
    //               Reject
    //             </Button>

    //             <Button
    //               onClick={() => handleEntryStatus("verified")}
    //               className="flex-1 bg-green-600 hover:bg-green-700 text-white gap-2 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
    //             >
    //               <CheckCircle className="w-4 h-4" />
    //               Approve
    //             </Button>
    //           </div>
    //         </div>
    //       )}
    //     </motion.div>
    //   </motion.div>
    // </AnimatePresence>
  );
}

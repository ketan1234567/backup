import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import MagicRings from "../animations/MagicRings";

export default function SuccessScreen({ employee }) {
  const [time, setTime] = useState("");
  const circleRef = useRef(null); // ✅ FIX: create ref

  const timer = 40;

  const [countdown, setCountdown] = useState(timer);
  const PHOTO_URL = import.meta.env.VITE_PHOTO_URL;

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const progress = countdown / timer;
  const strokeDashoffset = circumference * (1 - progress);

  useEffect(() => {
    setTime(new Date().toLocaleTimeString());
  }, []);

  useEffect(() => {
    if (!circleRef.current) return;

    // ✅ GSAP burst
    gsap.fromTo(
      circleRef.current,
      { scale: 0.8 },
      {
        scale: 1.15,
        duration: 0.25,
        yoyo: true,
        repeat: 1,
        ease: "power2.out",
      },
    );

    // 📳 Haptic feedback
    navigator.vibrate?.(120);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          window.location.reload(); // auto reset
          return 0;
        }
        return prev - 1;
      });
    }, 400);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-sm text-center">
      {/* Title */}
      <h2 className="text-lg font-bold text-green-400 mb-6 tracking-wide">
        ENTRY VERIFIED
      </h2>

      {/* Animated Badge */}
      <div className="flex justify-center mb-6">
        <div className="relative flex items-center justify-center">
          {/* Ripple Waves */}
          <motion.div
            className="absolute w-28 h-28 rounded-full border border-green-400/40"
            initial={{ scale: 0.5, opacity: 0.7 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />

          <motion.div
            className="absolute w-20 h-20 rounded-full border border-green-400/30"
            initial={{ scale: 0.5, opacity: 0.7 }}
            animate={{ scale: 2.4, opacity: 0 }}
            transition={{ duration: 1.6, delay: 0.5, repeat: Infinity }}
          />

          {/* Glow */}
          <motion.div
            className="absolute w-32 h-32 bg-green-400/20 blur-3xl rounded-full"
            animate={{ scale: [1, 1.4, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />

          <svg className="absolute w-24 h-24 -rotate-90" viewBox="0 0 120 120">
            {/* Background ring */}
            <circle
              cx="60"
              cy="60"
              r={radius}
              stroke="rgba(34,197,94,0.2)"
              strokeWidth="4"
              fill="transparent"
            />

            {/* Progress ring */}
            <motion.circle
              cx="60"
              cy="60"
              r={radius}
              stroke="#22c55e"
              strokeWidth="4"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: "linear" }}
            />
          </svg>

          {/* Main Circle (ATTACH REF HERE) */}
          <motion.div
            ref={circleRef} // ✅ IMPORTANT
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 180,
              damping: 12,
            }}
            className="relative z-10 w-16 h-16 rounded-full bg-green-500  flex items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.9)]"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.5, 1] }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-3xl font-bold text-white"
            >
              ✓
            </motion.span>
          </motion.div>
        </div>
      </div>

      {/* Card */}
      <div className="bg-black/30 backdrop-blur-md p-6 rounded-2xl border border-green-400">
        {/* Photo */}
        <div className="flex justify-center items-center mb-6">
          <div className="relative flex items-center justify-center">
            {/* <div className="absolute w-40 h-40 bg-red-500/20 blur-3xl rounded-full"></div> */}
            {/* Magic Rings */}
            <div className="absolute z-0">
              <MagicRings
                color="#ff4242"
                colorTwo="#ff4242"
                ringCount={6}
                speed={1}
                attenuation={10}
                lineThickness={2}
                baseRadius={0.35}
                radiusStep={0.1}
                scaleRate={0.1}
                opacity={1}
                blur={0}
                noiseAmount={0.1}
                rotation={0}
                ringGap={1.5}
                fadeIn={0.7}
                fadeOut={0.5}
                followMouse={false}
                mouseInfluence={0.2}
                hoverScale={1.2}
                parallax={0.05}
                clickBurst={false}
              />
            </div>

            {/* Employee Photo */}
            <img
              src={`${PHOTO_URL}/${employee?.photo}`}
              alt={employee?.name}
              className="relative bg-white z-50 w-36 h-36 rounded-full object-cover border border-red-400 shadow-[0_0_20px_rgba(255,0,0,0.6)]"
            />
          </div>
        </div>

        <h3 className="text-xl font-semibold text-white mb-2">
          Welcome {employee?.name}
        </h3>

        <p className="text-gray-300 text-sm">
          Employee ID: {employee?.emp_id || employee?.id}
        </p>

        <p className="text-gray-300 text-sm">
          Department: {employee?.department}
        </p>

        <p className="text-gray-400 text-sm mt-2">
            Entry Time:{" "}
            {employee?.entry_time
              ? new Date(employee.entry_time).toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : time}
        </p>
      </div>
    </div>
  );
}

import GlowButton from "./ui/GlowButton";

import MagicRings from "../animations/MagicRings";
import { log } from "three";

// export default function EmployeeVerificationStep({ employee, onNext }) {
export default function EmployeeVerificationStep({
  employee,
  onGenerateQR,
  onProceedGate,
}) {
  console.log("sdfgsdf", employee);
  const PHOTO_URL = import.meta.env.VITE_PHOTO_URL;

  return (
    <div className="w-full max-w-sm text-center">
      {/* Employee Card */}
      <div className="bg-black/20 p-6 backdrop-blur-sm rounded-2xl border-2 border-red-400">
        <h2 className="text-xl font-semibold mb-6 text-green-400">
          Indentity Verified
        </h2>
        {/* Photo */}
        <div className="flex justify-center items-center mb-6">
          <div className="relative flex items-center justify-center">
            <div className="absolute w-40 h-40 bg-red-500/20 blur-3xl rounded-full"></div>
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
              src={`${PHOTO_URL}/${employee.photo}`}
              alt={employee.name}
              className="relative bg-white z-50 w-36 h-36 rounded-full object-cover border border-red-400 shadow-[0_0_20px_rgba(255,0,0,0.6)]"
            />
          </div>
        </div>

        {/* Name */}
        <h3 className="text-4xl font-semibold text-white mb-2">
          {employee.name}
        </h3>

        {/* Department */}
        <p className="text-base text-gray-300">{employee.department}</p>

        {/* Email */}
        <p className="text-xs text-gray-400 mt-1">{employee.email}</p>
      </div>
      {/* Button */}
      {/* Generate QR */}
      <div className="mt-8">
        <GlowButton
          onClick={() => {
            console.log("Generate QR clicked");
            onGenerateQR();
          }}
        >
          Generate QR
        </GlowButton>
      </div>
      <div className="mt-4">
        {/* Proceed Gate */}
        <GlowButton
          onClick={() => {
            console.log("Proceed to Gate clicked");
            onProceedGate();
          }}
        >
          Proceed towards Gate
        </GlowButton>
      </div>
      {/* <div className="mt-8">
        <GlowButton
          onClick={() => {
            console.log("Employee confirmed");
            onNext();
          }}
        >
          Generate QR
        </GlowButton>
      </div>{" "}
      <div className="mt-4">
        <GlowButton
          onClick={() => {
            console.log("Employee confirmed");
            onNext();
          }}
        >
          Proceed towards Gate
        </GlowButton>
      </div> */}
    </div>
  );
}

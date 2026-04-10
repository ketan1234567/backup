import { useState } from "react";
import EmployeeIdStep from "../components/EmployeeIdStep";
import LiveClock from "../components/ui/LiveClock";
import EmployeeVerificationStep from "../components/EmployeeVerificationStep";
import AnimatedContent from "../animations/AnimatedContent";
import GateCodeStep from "../components/GateCodeStep";
import SuccessScreen from "../components/SuccessScreen";
import QrPassStep from "../components/QrPassStep";

export default function EntryFlow() {
  const [step, setStep] = useState(1);
  const [flowType, setFlowType] = useState(null);

  const [employee, setEmployee] = useState(null);
  const PHOTO_URL = import.meta.env.VITE_PHOTO_URL;


  const employeeAlreadyEntered=(employee)=>{
    setEmployee(employee)
    setStep(4)

  }

  return (
    <div className="relative min-h-screen w-full bg-black text-white overflow-hidden">
      {/* Background Video */}
      <div className="absolute inset-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        >
          <source src={`${PHOTO_URL}/videos/bg3.mp4`} type="video/mp4" />
        </video>
      </div>

      {/* <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]" /> */}

      {/* Layout container */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Logo Top */}
        <AnimatedContent
          distance={100}
          direction="vertical"
          reverse={true}
          duration={0.8}
          ease="power3.out"
          initialOpacity={0}
          animateOpacity={true}
          scale={1}
          threshold={0.2}
          delay={0}
        >
          <div className="relative flex justify-center pt-8 pb-8 ">
            {/* Blur Glow Behind Logo */}
            {/* <div className="absolute w-40 h-40 bg-red-500/40 blur-3xl rounded-full"></div> */}
            {/* Logo Image */}
            <img
              src="/assets/Ondirect-logo-1.png"
              alt="ONDIRECT"
              className="relative w-60 object-contain"
            />
          </div>
        </AnimatedContent>

        <div className="text-center pt-8">
          <AnimatedContent
            distance={100}
            direction="vertical"
            reverse={true}
            duration={0.8}
            ease="power3.out"
            initialOpacity={0}
            animateOpacity={true}
            scale={1}
            threshold={0.2}
            delay={0.5}
          >
            <h1 className="text-4xl tracking-wider text-white ledclass">
              Welcome to <span className="font-extrabold">RNR 2026 Event </span>{" "}
              Entry
            </h1>
          </AnimatedContent>
        </div>

        {/* Step Content Center */}
        <div className="flex-1 flex items-center justify-center px-6">
          {step === 1 && (
            <EmployeeIdStep
              onNext={(emp) => {
                setEmployee(emp);
                setStep(2);
              }}

              employeeAlreadyEntered={employeeAlreadyEntered}
            />
          )}

          {/* {step === 2 && (
            <EmployeeVerificationStep employee={employee} onNext={() => setStep(3)} />
          )} */}
          {step === 2 && (
            <EmployeeVerificationStep
              employee={employee}
              onGenerateQR={() => {
                setFlowType("qr");
                setStep(3);
              }}
              onProceedGate={() => {
                setFlowType("gate");
                setStep(3);
              }}
            />
          )}

          {/* {step === 3 && <GateCodeStep onNext={() => setStep(4)} />}

          {step === 3 && (
            <QrPassStep
              employee={employee}
              onScanned={(emp) => {
                setEmployee(emp);
                setStep(4);
              }}
              totalTime={30}
            />
          )} */}

          {step === 3 && flowType === "gate" && (
            <GateCodeStep  employee={employee} onNext={() => setStep(4)} />
          )}

          {step === 3 && flowType === "qr" && (
            <QrPassStep
              employee={employee}
              onScanned={(emp) => {
                setEmployee(emp);
                setStep(4);
              }}
              totalTime={30}
            />
          )}

          {step === 4 && <SuccessScreen employee={employee} />}
        </div>

        {/* Timer Bottom */}

        <div className="pb-8 text-center ">
          <AnimatedContent
            distance={100}
            direction="vertical"
            reverse={true}
            duration={0.8}
            ease="power3.out"
            initialOpacity={0}
            animateOpacity={true}
            scale={1}
            threshold={0.2}
            delay={1}
          >
            {/* <p className="text-sm text-gray-300">Current Live Time</p> */}
            <LiveClock />
          </AnimatedContent>
        </div>
      </div>
    </div>
  );
}

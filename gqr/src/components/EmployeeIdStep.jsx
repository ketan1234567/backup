import { useState } from "react";
import GlowButton from "./ui/GlowButton";
import { verifyEmployeeId } from "./Data/mockApi";
import { log } from "three";

export default function EmployeeIdStep({ onNext, employeeAlreadyEntered }) {
  const [employeeId, setEmployeeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!employeeId) return;

    setLoading(true);
    setError("");

    try {
      // const employee = await verifyEmployeeId(employeeId);
      const response = await fetch(
        // `http://localhost:3232/api/public/check-employee/${employeeId}`,
        `${API_BASE_URL}/public/check-employee/${employeeId}`,
      );

      const { employee, exists } = await response.json();
      console.log("Test1:", employee);

      if (exists == false) {
        throw new Error("Employee id does not exist.");
      }

      if (employee.status == "verified") {
        //throw new Error("Employee already entered.");
        employeeAlreadyEntered(employee);
      }else{
        onNext(employee); // ✅ pass real data
      }

      
    } catch (err) {
      setError(err.message);

       
    } finally {
      setLoading(false);
    }
  };

  // const handleSubmit = async (e) => {
  //     e.preventDefault();

  //     if (!employeeId) return;

  //     setLoading(true);
  //     setError("");

  //     try {
  //         // const employee = await verifyEmployeeId(employeeId);
  //         const employee = await verifyEmployeeId(employeeId);

  //         onNext(employee); // ✅ pass real data
  //     } catch (err) {
  //         setError(err);
  //     } finally {
  //         setLoading(false);
  //     }
  // };

  return (
    <div className="relative w-full max-w-sm px-6 text-center">
      {/* Logo */}
      {/* <h1 className="text-3xl font-bold text-red-400 mb-8 tracking-wider">
                ONDIRECT
            </h1> */}

      {/* Title */}
      <h2 className="text-3xl font-semibold mb-6 ledclass">
        Enter Employee ID
      </h2>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <input
          type="text"
          // inputMode="numeric"
          placeholder="Employee ID"
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          className="
              w-full h-14
              text-center text-2xl
              rounded-2xl
              bg-black/80
              border border-red-500/60
              focus:outline-none
              focus:ring-2
              focus:ring-red-500
              ledclass
            "
        />

        {/* ❌ Error */}
        {error && <p className="text-red-400 text-sm font-bold">{error}</p>}

        <GlowButton onClick={handleSubmit} className="ledclass">
          VERIFY ID
        </GlowButton>
      </form>

      {/* Info */}
      {/* <div className="mt-10 text-sm text-gray-300 space-y-2">

                <p>✔ Official ONDIRECT Event</p>
                <p>✔ 100% Secure Verification</p>

            </div> */}
    </div>
  );
}

import { useSearchParams } from "react-router-dom";

export default function ScanPage() {
  const [params] = useSearchParams();

  const session = params.get("session");
  const id = params.get("id");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-white p-6">
      <h1 className="text-2xl font-bold text-green-400">
        Scan Successful ✅
      </h1>

      <div className="mt-6 space-y-2 text-center">
        <p>Employee ID: {id}</p>
        <p>Session: {session}</p>
      </div>
    </div>
  );
}
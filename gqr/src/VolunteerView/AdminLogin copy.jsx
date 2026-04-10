import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { Lock, User, AlertCircle, Sliders, Check } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

export default function AdminLogin() {
  const [email, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    if (sessionStorage.getItem("adminToken")) {
      navigate("/volunteerDashboard");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await axios.post(
        // `http://192.168.21.64:3232/api/public/login`,
        `${API_BASE_URL}/public/login`,
        { email, password },
      );
      sessionStorage.setItem("adminToken", data.token);
      sessionStorage.setItem("adminName", data.full_name);
      navigate("/volunteerDashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden bg-gradient-to-br from-white via-gray-50 to-gray-100">
      {/* Background Glow */}
      <div className="absolute top-[-100px] left-[-100px] w-[300px] h-[300px] bg-red-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[300px] h-[300px] bg-red-500/10 rounded-full blur-3xl"></div>

      <Card className="w-full max-w-md backdrop-blur-md bg-white/80 border border-gray-200 shadow-2xl rounded-2xl transition-all">
        <CardHeader className="text-center space-y-2 pb-4">
          {/* Logo */}
          <div className="flex justify-center py-4">
            <img
              src="/assets/ondirect-logo.png"
              alt="ONDIRECT"
              className="w-44 sm:w-52 object-contain"
            />
          </div>

          {/* Title */}
          <CardTitle className="text-xl sm:text-2xl font-bold">
            RNR Party <span className="text-red-500">2026</span>
          </CardTitle>

          <CardDescription className="text-[10px] sm:text-xs tracking-widest uppercase text-gray-500">
            Volunteer Login
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 sm:p-8">
          {/* Error */}
          {error && (
            <div className="mb-5 p-3 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 text-sm border border-red-200">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Email"
                className="h-11 sm:h-12 pl-9 rounded-lg border-gray-300 focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all text-sm sm:text-base"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="h-11 sm:h-12 pl-9 rounded-lg border-gray-300 focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all text-sm sm:text-base"
              />
            </div>

            {/* Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 sm:h-12 mt-2 text-sm sm:text-base font-semibold bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-md transition-all active:scale-[0.97]"
            >
              {loading ? "Authenticating..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

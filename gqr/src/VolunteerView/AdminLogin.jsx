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
  const PHOTO_URL = import.meta.env.VITE_PHOTO_URL;

  useEffect(() => {
    // if (sessionStorage.getItem("adminToken")) {
    if (localStorage.getItem("adminToken")) {
      navigate("/volunteerDashboard");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE_URL}/public/login`, {
        email,
        password,
      });
      //sessionStorage.setItem("adminToken", data.token);
      //sessionStorage.setItem("adminName", data.full_name);
      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminName", data.full_name);
      navigate("/volunteerDashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-black">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        >
          {/* <source src="assets/videos/bg3.mp4" type="video/mp4" /> */}
          <source src={`${PHOTO_URL}/videos/bg3.mp4`} type="video/mp4" />
        </video>
      </div>

      {/* Neon Glow Effects */}
      <div className="absolute top-[-120px] left-[-120px] w-[350px] h-[350px] bg-red-600/20 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-120px] right-[-120px] w-[350px] h-[350px] bg-pink-500/20 rounded-full blur-[120px]"></div>

      {/* Glass Card */}
      <Card className="relative w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 shadow-[0_0_40px_rgba(255,0,0,0.2)] rounded-2xl">
        <CardHeader className="text-center space-y-3 pb-4">
          {/* Logo */}
          <div className="flex justify-center py-4">
            <img
              src="/assets/Ondirect-logo-1.png"
              alt="ONDIRECT"
              className="w-44 sm:w-52 object-contain brightness-110"
            />
          </div>

          {/* Title */}
          <CardTitle className="text-5xl font-bold text-white tracking-wide">
            RNR Party <span className="text-red-500">2026</span>
          </CardTitle>

          <CardDescription className="text-sm tracking-widest font-bold uppercase text-gray-400">
             Volunteer / Admin Login
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 sm:p-8">
          {/* Error */}
          {error && (
            <div className="mb-5 p-3 bg-red-500/10 text-red-400 rounded-lg flex items-center gap-2 text-sm border border-red-500/20">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div className="relative group">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-red-400 transition" />
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Email"
                className="h-12 pl-9 bg-white/5 border border-white/10 text-white placeholder:text-gray-400 rounded-lg 
              focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all"
              />
            </div>

            {/* Password */}
            <div className="relative group">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-red-400 transition" />
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="h-12 pl-9 bg-white/5 border border-white/10 text-white placeholder:text-gray-400 rounded-lg 
              focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all"
              />
            </div>

            {/* Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-3 font-semibold text-base 
            bg-red-500 hover:bg-red-600 text-white rounded-lg 
            shadow-[0_0_20px_rgba(255,0,0,0.6)] 
            hover:shadow-[0_0_30px_rgba(255,0,0,0.9)]
            transition-all duration-300 active:scale-[0.96]"
            >
              {loading ? "Entering..." : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

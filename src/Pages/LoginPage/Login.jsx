import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { HiEye, HiEyeOff } from "react-icons/hi";
import { FcGoogle } from "react-icons/fc";
import { toast } from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import AuthShell from "../../Components/AuthShell";
import logo from "../../assets/logo.png";

const labelClass = "block text-[13px] font-bold text-cocoa mb-1.5";
const fieldClass =
  "w-full bg-white border border-[#ddd2c4] rounded-xl px-4 py-3 text-[15px] text-cocoa placeholder:text-cocoa-soft/70 focus:outline-none focus:border-caramel focus:ring-2 focus:ring-caramel/25 transition";

const Login = () => {
  const { loginWithGoogle, loginWithEmail, loading } = useAuth() || {};
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    try {
      await loginWithEmail(email, password);
      toast.success("Logged in successfully!");
      setTimeout(
        () => navigate(location.state?.from?.pathname || "/dashboard", { replace: true }),
        800
      );
    } catch {
      toast.error("Wrong email or password, or the account does not exist.");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      toast.success("Logged in with Google!");
      setTimeout(() => navigate("/dashboard", { replace: true }), 800);
    } catch {
      toast.error("Google login failed. Please try again.");
    }
  };

  return (
    <AuthShell>
      <Link to="/" className="flex items-center gap-3 mb-5">
        <img src={logo} alt="Mahi Bakery logo" className="h-10 w-auto object-contain" />
        <span className="font-extrabold text-lg tracking-tight">Mahi Bakery</span>
      </Link>
      <h2 className="font-display font-semibold text-[32px] leading-tight">
        Welcome back
      </h2>
      <p className="mt-2 mb-6 text-[15px] text-cocoa-soft">
        Log in to your account to open the dashboard.
      </p>

      <button
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-2.5 bg-white border border-[#ddd2c4] hover:border-caramel rounded-xl py-3 font-semibold text-[15px] text-cocoa transition cursor-pointer disabled:opacity-60"
        disabled={loading}
      >
        <FcGoogle className="text-xl" />
        Continue with Google
      </button>

      <div className="flex items-center gap-3.5 my-5 text-[13px] font-semibold text-cocoa-soft">
        <div className="flex-1 h-px bg-cream-line" />
        or
        <div className="flex-1 h-px bg-cream-line" />
      </div>

      <form onSubmit={handleEmailLogin}>
        <label htmlFor="login-email" className={labelClass}>
          Email address
        </label>
        <input
          id="login-email"
          type="email"
          className={`${fieldClass} mb-4`}
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="username"
        />
        <label htmlFor="login-password" className={labelClass}>
          Password
        </label>
        <div className="relative mb-5">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            className={`${fieldClass} pr-11`}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          <button
            type="button"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cocoa-soft focus:outline-none cursor-pointer"
            onClick={() => setShowPassword((v) => !v)}
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <HiEyeOff /> : <HiEye />}
          </button>
        </div>
        <button
          type="submit"
          className="w-full bg-bakery text-[#fff7ea] font-bold text-[15px] py-3.5 rounded-xl hover:bg-bakery-dark transition cursor-pointer disabled:opacity-60"
          disabled={loading}
        >
          Log in
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-cocoa-soft">
        New here?{" "}
        <Link to="/register" className="font-extrabold text-caramel hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
};

export default Login;

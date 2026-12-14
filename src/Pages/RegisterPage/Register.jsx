import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getAuth, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import app from "../../../Firebase/Firebase.config";
import { HiEye, HiEyeOff } from "react-icons/hi";
import { toast } from "react-hot-toast";
import AuthShell from "../../Components/AuthShell";
import logo from "../../assets/logo.png";

const labelClass = "block text-[13px] font-bold text-cocoa mb-1.5";
const fieldClass =
  "w-full bg-white border border-[#ddd2c4] rounded-xl px-4 py-2.5 text-[15px] text-cocoa placeholder:text-cocoa-soft/70 focus:outline-none focus:border-caramel focus:ring-2 focus:ring-caramel/25 transition";

const Register = () => {
  const { saveUserToDB } = useAuth() || {};
  const [displayName, setDisplayName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const auth = getAuth(app);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Password and confirm password do not match.");
      return;
    }
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName, photoURL });
      if (saveUserToDB) {
        await saveUserToDB({
          displayName,
          photoURL,
          email,
          role: "user",
        });
      }
      setLoading(false);
      toast.success("Account created successfully!");
      setTimeout(() => navigate("/"), 800);
    } catch {
      toast.error("Registration failed. This email may already be in use.");
      setLoading(false);
    }
  };

  const passwordField = (id, label, value, setValue, show, setShow, placeholder) => (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          className={`${fieldClass} pr-11`}
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
          autoComplete="new-password"
        />
        <button
          type="button"
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cocoa-soft focus:outline-none cursor-pointer"
          onClick={() => setShow((v) => !v)}
          tabIndex={-1}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <HiEyeOff /> : <HiEye />}
        </button>
      </div>
    </div>
  );

  return (
    <AuthShell>
      <Link to="/" className="flex items-center gap-3 mb-4">
        <img src={logo} alt="Mahi Bakery logo" className="h-9 w-auto object-contain" />
        <span className="font-extrabold text-lg tracking-tight">Mahi Bakery</span>
      </Link>
      <h2 className="font-display font-semibold text-[30px] leading-tight">
        Create your account
      </h2>
      <p className="mt-1.5 mb-5 text-[15px] text-cocoa-soft">
        Mahi Bakery's records are private. Create an account to open your own workspace and keep your business accounts separately.
      </p>

      <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
        <div>
          <label htmlFor="register-name" className={labelClass}>
            Full name
          </label>
          <input
            id="register-name"
            type="text"
            className={fieldClass}
            placeholder="Your name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            autoComplete="name"
          />
        </div>
        <div>
          <label htmlFor="register-photo" className={labelClass}>
            Profile photo URL <span className="font-semibold text-cocoa-soft">(optional)</span>
          </label>
          <input
            id="register-photo"
            type="text"
            className={fieldClass}
            placeholder="https://example.com/photo.jpg"
            value={photoURL}
            onChange={(e) => setPhotoURL(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="register-email" className={labelClass}>
            Email address
          </label>
          <input
            id="register-email"
            type="email"
            className={fieldClass}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
        </div>
        {passwordField(
          "register-password",
          "Password",
          password,
          setPassword,
          showPassword,
          setShowPassword,
          "Create a password"
        )}
        {passwordField(
          "register-confirm",
          "Confirm password",
          confirmPassword,
          setConfirmPassword,
          showConfirm,
          setShowConfirm,
          "Repeat your password"
        )}
        <button
          type="submit"
          className="w-full bg-bakery text-[#fff7ea] font-bold text-[15px] py-3 rounded-xl hover:bg-bakery-dark transition cursor-pointer disabled:opacity-60 mt-1"
          disabled={loading}
        >
          Create account
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-cocoa-soft">
        Already have an account?{" "}
        <Link to="/login" className="font-extrabold text-caramel hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
};

export default Register;

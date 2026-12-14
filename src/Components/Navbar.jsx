import React, { useState } from "react";
import logo from "../assets/logo.png";
import { Link, useNavigate } from "react-router-dom";

import { motion, AnimatePresence } from "framer-motion";
import useAuth from "../hooks/useAuth";

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const auth = useAuth() || {};
  const { user, dbUser, logout, loading } = auth;

  const dropdownVariants = {
    hidden: { opacity: 0, rotateX: -90, transformOrigin: "top center" },
    visible: {
      opacity: 1,
      rotateX: 0,
      transition: { type: "spring", stiffness: 300, damping: 20 },
    },
    exit: { opacity: 0, rotateX: -90, transition: { duration: 0.2 } },
  };

  React.useEffect(() => {
    if (!dropdownOpen) return;
    const handleClick = (e) => {
      if (!e.target.closest(".user-dropdown")) setDropdownOpen(false);
    };
    window.addEventListener("mousedown", handleClick);
    return () => window.removeEventListener("mousedown", handleClick);
  }, [dropdownOpen]);

  const linkClass =
    "text-cocoa font-semibold text-[15px] hover:text-caramel transition-colors";

  return (
    <>
      <nav className="w-full flex items-center justify-between px-5 sm:px-8 lg:px-12 py-4 sm:py-5 shrink-0 relative z-20">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Mahi Bakery logo" className="h-10 sm:h-11 w-auto object-contain" />
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-cocoa">
            Mahi Bakery
          </span>
        </Link>
        <ul className="hidden md:flex items-center gap-9">
          <li>
            <Link to="/" className={linkClass}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/dashboard" className={linkClass}>
              Dashboard
            </Link>
          </li>
          <li>
            <a href="#contact" className={linkClass}>
              Contact
            </a>
          </li>
        </ul>
        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative user-dropdown">
              <img
                src={user.photoURL || "https://i.ibb.co/2kR8Fq3/user.png"}
                alt="User"
                className="w-10 h-10 rounded-full border border-cream-line cursor-pointer transition hover:ring-2 hover:ring-caramel/50"
                onClick={() => setDropdownOpen((v) => !v)}
                tabIndex={0}
              />
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={dropdownVariants}
                    className="absolute right-0 mt-2 w-56 bg-cream-card shadow-xl rounded-2xl border border-cream-line py-4 px-4 z-50 origin-top"
                  >
                    <div className="flex flex-col items-center gap-2 mb-3">
                      <img
                        src={user.photoURL || "https://i.ibb.co/2kR8Fq3/user.png"}
                        alt="User"
                        className="w-12 h-12 rounded-full border border-cream-line"
                      />
                      <span className="font-semibold text-cocoa text-base">
                        {user.displayName || dbUser?.displayName || "No name"}
                      </span>
                      <span className="text-xs text-cocoa-soft break-all text-center">
                        {user.email}
                      </span>
                    </div>
                    <button
                      onClick={logout}
                      className="w-full mt-2 bg-bakery text-cream-card py-2 rounded-full font-semibold hover:bg-bakery-dark transition"
                      disabled={loading}
                    >
                      Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="bg-bakery text-[#fff7ea] font-bold text-[15px] px-6 py-2.5 rounded-full hover:bg-bakery-dark transition cursor-pointer"
              disabled={loading}
            >
              Log in
            </button>
          )}
          <button
            className="md:hidden text-cocoa focus:outline-none text-3xl leading-none px-1"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
          >
            &#9776;
          </button>
        </div>
      </nav>

      {/* Drawer for mobile */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-cream-card shadow-lg z-50 transform transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-cream-line">
          <span className="flex items-center gap-2 font-extrabold text-cocoa">
            <img src={logo} alt="Mahi Bakery logo" className="h-9 w-auto object-contain" />
            Mahi Bakery
          </span>
          <button
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            className="text-3xl text-cocoa focus:outline-none leading-none"
          >
            &times;
          </button>
        </div>
        <ul className="flex flex-col gap-6 px-6 py-8">
          <li>
            <Link to="/" className={linkClass} onClick={() => setDrawerOpen(false)}>
              Home
            </Link>
          </li>
          <li>
            <Link
              to="/dashboard"
              className={linkClass}
              onClick={() => setDrawerOpen(false)}
            >
              Dashboard
            </Link>
          </li>
          <li>
            <a href="#contact" className={linkClass} onClick={() => setDrawerOpen(false)}>
              Contact
            </a>
          </li>
        </ul>
      </div>
      {drawerOpen && (
        <div
          className="fixed inset-0 bg-cocoa/30 backdrop-blur-sm z-40"
          onClick={() => setDrawerOpen(false)}
        />
      )}
    </>
  );
};

export default Navbar;

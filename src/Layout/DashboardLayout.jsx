import React, { useEffect, useState } from "react";
import Sidebar from "../Components/Sidebar";
import { Link, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { isAllowedEmail } from "../config/allowlist";
import { apiFetch } from "../config/api";

const   DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const [showWelcome, setShowWelcome] = useState(false);

  // New private workspaces start empty: point their owner at the first
  // step instead of a blank dashboard. Mahi Bakery admins never see it.
  useEffect(() => {
    if (!user?.email || isAllowedEmail(user.email)) return;
    let cancelled = false;
    apiFetch("/api/items")
      .then((res) => (res.ok ? res.json() : []))
      .then((items) => {
        if (!cancelled && Array.isArray(items) && items.length === 0) {
          setShowWelcome(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user?.email]);

  return (
    <div className="bg-primary min-h-screen flex flex-row">
      {/* Sidebar Toggle Button for mobile */}
      <button
        className="md:hidden fixed top-4 left-4 z-40 bg-white/75 text-secondary rounded p-2 shadow"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open sidebar"
      >
        {/* Hamburger icon */}
        <svg
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div
        className={`
          fixed top-0 left-0 z-40
          h-screen w-80
          bg-white
          transition-transform duration-200
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
          flex-shrink-0
          md:block
        `}
        style={{ maxWidth: "100vw" }}
      >
        {/* Close button for mobile */}
        <div className="md:hidden flex justify-end p-2">
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="text-gray-700"
          >
            <svg
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
        </div>
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      {/* Main Content */}
      <main className="flex-1 p-2 sm:p-4 md:p-6 overflow-auto md:ml-80">
        {showWelcome && (
          <div className="mb-4 rounded-2xl border border-[#e7cda1] bg-[#fff7ea] px-5 py-4 text-[#3a2413]">
            <p className="font-bold">Welcome to your own workspace</p>
            <p className="mt-1 text-sm leading-relaxed">
              This space is private to you — write your entries in English
              or Bangla, as you like. Start by adding your items and
              ingredients, then your salesmen, and your daily accounts
              will build up here.
            </p>
            <Link
              to="/dashboard/add-food-item"
              className="mt-3 inline-block rounded-full bg-[#8a4b16] px-5 py-2 text-sm font-bold text-[#fff7ea]"
            >
              Add your first item
            </Link>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;

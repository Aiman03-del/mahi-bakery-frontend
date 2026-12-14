import React, { useEffect, useState } from "react";
import Sidebar from "../Components/Sidebar";
import { Link, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { isAllowedEmail } from "../config/allowlist";
import { apiFetch } from "../config/api";
import { LanguageProvider } from "../provider/LanguageContext";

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
    <LanguageProvider>
    <div className="dashboard-shell min-h-screen flex flex-row">
      {/* Sidebar Toggle Button for mobile */}
      <button
        className="md:hidden fixed top-3.5 left-4 z-40 w-10 h-10 grid place-items-center bg-[#fffaf0] text-[#8a4b16] rounded-xl border border-[#e3d3b8] shadow-[0_10px_24px_rgba(90,60,25,0.16)]"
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
          h-screen w-[264px]
          bg-[#3a2413]
          transition-transform duration-200
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
          flex-shrink-0
          md:block
        `}
        style={{ maxWidth: "100vw" }}
      >
        {/* Close button for mobile */}
        <div className="md:hidden absolute top-2 right-2 z-10 flex justify-end p-2">
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="text-[#d9c39c]"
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
      <main className="flex-1 min-w-0 px-4 pb-8 sm:px-6 md:px-10 md:py-9 overflow-auto md:ml-[264px]">
        {showWelcome && (
          <div className="mb-6 rounded-[22px] border border-[#e3d3b8] bg-[#fffaf0] px-6 py-5 text-[#3a2413] shadow-[0_14px_32px_rgba(90,60,25,0.13)]">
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
    </LanguageProvider>
  );
};

export default DashboardLayout;

import React from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import LoadingScreen from "../Components/LoadingScreen";
import { isAllowedEmail } from "../config/allowlist";
import logo from "../assets/logo.png";

const features = [
  {
    title: "Daily Sale & Dues",
    text: "Each salesman's sale, deposit and due, counted every day.",
  },
  {
    title: "Salesman Orders",
    text: "What each salesman takes out, item by item.",
  },
  {
    title: "Items & Ingredients",
    text: "Stock of products and raw materials, always up to date.",
  },
  {
    title: "Daily Calculation & Expense",
    text: "Production, usage and costs for the day.",
  },
];

// Shown to signed-in accounts that are not bakery admins: they see what
// the system does, never the bakery's private data.
const AdminOnlyPage = ({ user, logout }) => {
  const navigate = useNavigate();
  return (
    <div className="h-dvh w-full overflow-hidden bg-cream text-cocoa flex flex-col">
      <header className="flex items-center justify-between px-5 sm:px-8 lg:px-12 py-3 sm:py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src={logo}
            alt="Mahi Bakery logo"
            className="h-9 sm:h-11 w-auto object-contain"
          />
          <span className="font-display font-semibold text-lg sm:text-xl">
            Mahi Bakery
          </span>
        </Link>
        <button
          onClick={async () => {
            await logout();
            navigate("/login", { replace: true });
          }}
          className="bg-bakery text-[#fff7ea] font-bold text-sm px-5 py-2.5 rounded-full hover:bg-bakery-dark transition cursor-pointer"
        >
          Log out
        </button>
      </header>

      <main className="flex-1 min-h-0 flex flex-col items-center justify-center px-5 sm:px-8 pb-5 text-center">
        <p className="text-[11px] sm:text-[13px] font-extrabold tracking-[0.18em] uppercase text-caramel">
          Admin only
        </p>
        <h1 className="font-display font-semibold tracking-tight leading-[1.05] text-[30px] sm:text-5xl mt-2 max-w-[640px]">
          This dashboard is for the{" "}
          <em className="italic text-caramel">bakery admins</em>.
        </h1>
        <p className="text-cocoa-soft text-sm sm:text-base leading-relaxed max-w-[560px] mt-3">
          Mahi Bakery&apos;s management system keeps the daily work of the
          bakery in one place instead of paper notebooks. The records inside
          are private, so only the bakery admin accounts can open them.
        </p>
        {user.email && (
          <p className="mt-2.5 text-[13px] font-semibold text-cocoa-soft break-all">
            Signed in as {user.email}
          </p>
        )}

        <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:gap-x-10 sm:gap-y-5 w-full max-w-[620px] text-left border-t border-cream-line pt-4 sm:pt-6 mt-4 sm:mt-6">
          {features.map((f) => (
            <div key={f.title} className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-caramel"
              />
              <div>
                <h2 className="font-bold text-[13px] sm:text-[15px] leading-snug">
                  {f.title}
                </h2>
                <p className="text-cocoa-soft text-[12px] sm:text-sm leading-snug mt-0.5">
                  {f.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <Link
          to="/"
          className="mt-5 sm:mt-7 inline-block border border-bakery text-bakery font-bold text-sm px-6 py-2.5 rounded-full hover:bg-bakery hover:text-[#fff7ea] transition"
        >
          Back to home
        </Link>
      </main>
    </div>
  );
};

const PrivateRoute = ({ children }) => {
  const { user, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen variant="full" />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAllowedEmail(user.email)) {
    return <AdminOnlyPage user={user} logout={logout} />;
  }

  return children;
};

export default PrivateRoute;

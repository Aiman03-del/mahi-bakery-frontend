import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AiOutlineHome } from "react-icons/ai";
import { IoArrowBackOutline } from "react-icons/io5";
import { BsCalendar2Day, BsPlusSquare } from "react-icons/bs";
import { GiReceiveMoney } from "react-icons/gi";
import logo from "../assets/logo.png";
import useAuth from "../hooks/useAuth";

const NAV_ITEMS = [
  { to: "/dashboard/daily-calculation", label: "Daily Calculation", Icon: BsCalendar2Day },
  { to: "/dashboard/daily-net-expense", label: "Daily Net Expense", Icon: GiReceiveMoney },
  { to: "/dashboard/daily-sale", label: "Daily Sale", Icon: BsPlusSquare },
  { to: "/dashboard/salesman-order", label: "Salesman Order", Icon: BsPlusSquare },
  { to: "/dashboard/add-food-item", label: "Add Food Item", Icon: BsPlusSquare },
  {
    to: "/dashboard/manage-items-ingredients",
    label: "Manage Items & Ingredients",
    Icon: BsPlusSquare,
  },
];

const Sidebar = ({ onNavigate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { dbUser, user } = useAuth() || {};
  const displayName = dbUser?.displayName || user?.displayName || "User Name";
  const email = dbUser?.email || user?.email || "user@email.com";
  const photoURL = dbUser?.photoURL || user?.photoURL || "";

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sticky top-0 h-screen w-80 bg-white shadow-xl flex flex-col justify-between py-8 px-6 border-r border-gray-100 max-h-screen">
      {/* Top: Logo & Title */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            <img src={logo} alt="Logo" className="h-10 w-14 object-contain" />
          </div>
          <span className="text-2xl font-extrabold text-secondary tracking-wide whitespace-nowrap">
            Mahi Bakery
          </span>
        </div>

        {/* Home & Back Icons Row */}
        <div className="flex gap-2 mb-4">
          <Link
            to="/"
            onClick={() => onNavigate && onNavigate()}
            className={`flex items-center justify-center w-full px-0 py-3 rounded-lg text-base font-medium transition group
              ${
                isActive("/")
                  ? "bg-primary/30 text-accent font-bold"
                  : "text-secondary hover:bg-primary/20 hover:text-accent"
              }
            `}
            style={{ flex: 1 }}
            title="Home"
          >
            <AiOutlineHome
              className={`text-2xl mx-auto ${
                isActive("/") ? "text-accent" : "group-hover:text-accent"
              }`}
            />
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-full px-0 py-3 rounded-lg text-base font-medium transition group text-secondary hover:bg-primary/20 hover:text-accent"
            style={{ flex: 1 }}
            title="Back"
          >
            <IoArrowBackOutline className="text-2xl mx-auto" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 min-h-0">
          <ul className="flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-300px)] pr-2 custom-scrollbar">
            {NAV_ITEMS.map(({ to, label, Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={() => onNavigate && onNavigate()}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition group
                    ${
                      isActive(to)
                        ? "bg-primary/30 text-accent font-bold"
                        : "text-secondary hover:bg-primary/20 hover:text-accent"
                    }
                  `}
                >
                  <Icon
                    className={`text-xl ${
                      isActive(to) ? "text-accent" : "group-hover:text-accent"
                    }`}
                  />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Bottom: user info only */}
      <div>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10">
          {photoURL ? (
            <img
              src={photoURL}
              alt={displayName}
              className="w-12 h-12 rounded-full object-cover shadow"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-white font-bold text-lg shadow">
              {displayName?.[0] || "U"}
            </div>
          )}
          <div>
            <div className="font-semibold text-secondary leading-tight">
              {displayName}
            </div>
            <div className="text-xs text-gray-400">{email}</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

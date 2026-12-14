import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AiOutlineHome } from "react-icons/ai";
import { IoArrowBackOutline } from "react-icons/io5";
import { BsCalendar2Day, BsPlusSquare } from "react-icons/bs";
import { GiReceiveMoney } from "react-icons/gi";
import logo from "../assets/logo.png";
import useAuth from "../hooks/useAuth";
import { useLang } from "../provider/LanguageContext";
import { MdTranslate } from "react-icons/md";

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
  const { lang, toggle } = useLang();
  const displayName = dbUser?.displayName || user?.displayName || "User Name";
  const email = dbUser?.email || user?.email || "user@email.com";
  const photoURL = dbUser?.photoURL || user?.photoURL || "";

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sticky top-0 h-screen w-full bg-[#3a2413] text-[#f3e5cb] flex flex-col justify-between py-7 px-5 max-h-screen">
      {/* Top: Logo & Title */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center gap-3 mb-8 px-1.5">
          <img src={logo} alt="Logo" className="h-11 w-11 object-contain" />
          <span className="whitespace-nowrap"><span className="block font-display text-[21px] font-semibold leading-tight text-[#fdf3df]">Mahi Bakery</span><span className="block text-[10.5px] uppercase tracking-[0.16em] text-[#c8a87e] mt-0.5">Management</span></span>
        </div>

        {/* Home & Back Icons Row */}
        <div className="flex gap-2 mb-4">
          <Link
            to="/"
            onClick={() => onNavigate && onNavigate()}
            className={`flex items-center justify-center w-full px-0 py-2.5 rounded-[14px] text-base font-medium transition group ${
                isActive("/") ? "bg-[#b4651f] text-[#fff7ea]" : "text-[#d9c39c] hover:bg-white/10 hover:text-[#fdf3df]"
              }`}
            style={{ flex: 1 }}
            title="Home"
          >
            <AiOutlineHome
              className="text-[22px] mx-auto"
            />
          </Link>
          <button
            onClick={toggle}
            className="flex items-center justify-center gap-1.5 w-full px-0 py-2.5 rounded-[14px] text-sm font-semibold transition text-[#d9c39c] hover:bg-white/10 hover:text-[#fdf3df]"
            style={{ flex: 1.4 }}
            title="Translate labels Bangla / English"
          >
            <MdTranslate className="text-[20px]" />
            {lang === "bn" ? "English" : "বাংলা"}
          </button>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-full px-0 py-2.5 rounded-[14px] text-base font-medium transition group text-[#d9c39c] hover:bg-white/10 hover:text-[#fdf3df]"
            style={{ flex: 1 }}
            title="Back"
          >
            <IoArrowBackOutline className="text-2xl mx-auto" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 min-h-0">
          <ul className="flex flex-col gap-1 overflow-y-auto max-h-[calc(100vh-300px)] pr-1 custom-scrollbar">
            {NAV_ITEMS.map(({ to, label, Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={() => onNavigate && onNavigate()}
                  className={`flex items-center gap-3 px-3.5 py-[11px] rounded-[14px] text-[14.5px] transition group ${
                      isActive(to)
                        ? "bg-[#b4651f] text-[#fff7ea] font-semibold shadow-[0_8px_18px_rgba(0,0,0,0.25)]"
                        : "text-[#d9c39c] font-medium hover:bg-white/10 hover:text-[#fdf3df]"
                    }`}
                >
                  <Icon className="text-lg shrink-0" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Bottom: user info only */}
      <div className="min-w-0">
        <div className="flex items-center gap-3 p-3.5 rounded-[22px] bg-[#4a2f18] border border-[#5c3d20] shadow-[0_14px_32px_rgba(0,0,0,0.2)]">
          {photoURL ? (
            <img
              src={photoURL}
              alt={displayName}
              className="w-[38px] h-[38px] rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="w-[38px] h-[38px] rounded-full bg-[#8a4b16] flex items-center justify-center text-[#fff7ea] font-bold text-[15px] shrink-0">
              {displayName?.[0] || "U"}
            </div>
          )}
          <div>
            <div className="font-semibold text-[#fdf3df] text-[13.5px] leading-tight truncate">
              {displayName}
            </div>
            <div className="text-[11.5px] text-[#c8a87e] truncate">{email}</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

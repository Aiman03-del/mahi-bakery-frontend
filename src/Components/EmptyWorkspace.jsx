import React from "react";
import { Link } from "react-router-dom";

// Shown when a workspace has no data yet (e.g. a brand-new account),
// instead of a blank page. Existing Bangla labels stay untouched;
// this guidance is in English like the welcome banner.
const EmptyWorkspace = ({ title, message }) => (
  <div className="p-4 sm:p-8 max-w-2xl mx-auto">
    <div className="bg-[#fffaf0] border border-[#e7d9c3] rounded-[22px] shadow-[0_18px_40px_-18px_rgba(58,36,19,0.35)] px-6 py-10 text-center">
      <h2 className="font-display text-2xl font-semibold text-[#3a2413] mb-3">
        {title}
      </h2>
      <p className="text-[#7a5c3e] leading-relaxed mb-6">{message}</p>
      <Link
        to="/dashboard/add-food-item"
        className="inline-block bg-[#b4651f] hover:bg-[#9a5518] text-[#fff7ea] font-semibold px-6 py-3 rounded-full transition"
      >
        Add your first item
      </Link>
    </div>
  </div>
);

export default EmptyWorkspace;

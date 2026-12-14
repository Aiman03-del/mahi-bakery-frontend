import React, { createContext, useContext, useState } from "react";

// Dashboard label language: Bangla by default (as the bakery admin
// asked), English when the user taps Translate in the sidebar.
// Only fixed labels change — the user's own entries never do.
const LanguageContext = createContext({ lang: "bn", toggle: () => {} });

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(
    () => localStorage.getItem("dashboard-lang") || "bn"
  );
  const toggle = () =>
    setLang((prev) => {
      const next = prev === "bn" ? "en" : "bn";
      localStorage.setItem("dashboard-lang", next);
      return next;
    });
  return (
    <LanguageContext.Provider value={{ lang, toggle }}>
      {children}
    </LanguageContext.Provider>
  );
};

// t("ঘরের মাল", "House stock") -> label in the chosen language
export const useLang = () => {
  const { lang, toggle } = useContext(LanguageContext);
  const t = (bn, en) => (lang === "en" ? en : bn);
  return { lang, toggle, t };
};

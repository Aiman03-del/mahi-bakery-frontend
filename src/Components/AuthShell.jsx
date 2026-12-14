import { Link } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import logo from "../assets/logo.png";
import chef from "../assets/heroImage1.png";

/**
 * Warm Cream Editorial shell for the login / register pages:
 * cream panel with the chef on desktop, a single card on mobile.
 * Always one screen tall — no page scroll.
 */
const AuthShell = ({ children }) => {
  return (
    <div className="h-dvh w-full overflow-hidden bg-cream text-cocoa grid lg:grid-cols-[1.05fr_0.95fr]">
      <Toaster position="top-center" />

      <aside className="hidden lg:flex flex-col justify-between bg-cream-deep px-11 py-9 overflow-hidden">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Mahi Bakery logo" className="h-11 w-auto object-contain" />
          <span className="font-extrabold text-xl tracking-tight">Mahi Bakery</span>
        </Link>
        <img
          src={chef}
          alt="Mahi Bakery chef carrying fresh bread"
          className="max-h-[58%] self-center object-contain"
        />
        <div>
          <p className="font-display font-semibold text-[32px] leading-tight">
            Good bread, <em className="italic text-caramel">honest</em> mornings.
          </p>
          <p className="mt-2 text-cocoa-soft">
            Today&apos;s sales and orders are waiting inside.
          </p>
        </div>
      </aside>

      <main className="min-h-0 grid place-items-center px-4 sm:px-6 py-4 overflow-hidden">
        <div className="w-full max-w-[430px] bg-cream-card border border-cream-line rounded-3xl shadow-[0_24px_50px_rgba(120,75,25,0.14)] lg:shadow-none px-6 py-6 sm:px-9 sm:py-8 max-h-full overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AuthShell;

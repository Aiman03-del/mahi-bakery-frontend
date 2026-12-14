import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import heroImage from "../../assets/heroImage1.png";
import Navbar from "../../Components/Navbar";

const stats = [
  { value: "Fresh", label: "baked every morning" },
  { value: "33+", label: "items on the shelf" },
  { value: "Daily", label: "sales, tracked live" },
];

const Hero = () => {
  return (
    <section className="h-dvh w-full overflow-hidden bg-cream text-cocoa flex flex-col">
      <Navbar />

      <main className="flex-1 min-h-0 grid grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-[1.05fr_0.95fr] items-center gap-4 lg:gap-10 px-5 sm:px-8 lg:px-12 pb-5 lg:pb-9">
        <motion.div
          className="flex flex-col items-start gap-3.5 sm:gap-5 lg:gap-6 pt-1 lg:pt-0"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <p className="text-[11px] sm:text-[13px] font-extrabold tracking-[0.18em] uppercase text-caramel">
            Fresh from the oven
          </p>
          <h1 className="font-display font-semibold tracking-tight leading-[1.02] text-[38px] sm:text-6xl lg:text-[76px]">
            Good bread,
            <br />
            <em className="italic text-caramel">honest</em> mornings.
          </h1>
          <p className="text-cocoa-soft text-sm sm:text-lg leading-relaxed max-w-[520px]">
            An ideal home of quality food — buns, cakes and pastries baked
            fresh every day, with every sale counted as it happens.
          </p>
          <div className="flex flex-nowrap items-center gap-2.5 sm:gap-3">
            <Link
              to="/dashboard"
              className="bg-bakery text-[#fff7ea] font-bold text-sm sm:text-[15px] px-5 sm:px-7 py-2.5 sm:py-3.5 whitespace-nowrap rounded-full hover:bg-bakery-dark transition"
            >
              Go to dashboard
            </Link>
            <Link
              to="/login"
              className="border-[1.5px] border-[#c9a877] text-[#5c3a1a] font-bold text-sm sm:text-[15px] px-5 sm:px-7 py-2.5 sm:py-3.5 whitespace-nowrap rounded-full hover:bg-cream-deep/60 transition"
            >
              See what&apos;s fresh
            </Link>
          </div>
          <div className="flex gap-7 sm:gap-10 pt-1">
            {stats.map((s) => (
              <div key={s.label}>
                <b className="block font-display font-semibold text-[22px] sm:text-[28px] leading-none">
                  {s.value}
                </b>
                <span className="block mt-1.5 text-xs sm:text-[13px] font-semibold text-cocoa-soft">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="relative h-full min-h-0 flex items-stretch lg:items-center justify-center"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.12, ease: "easeOut" }}
        >
          <div className="w-full max-w-[480px] h-full lg:h-[92%] bg-cream-deep border border-[#e7cda1] rounded-t-[999px] rounded-b-[28px] flex items-end justify-center overflow-hidden">
            <img
              src={heroImage}
              alt="Mahi Bakery chef carrying fresh bread"
              className="h-[94%] max-w-full object-contain"
            />
          </div>
          <div
            id="contact"
            className="hidden lg:block absolute left-0 bottom-[12%] bg-cream-card rounded-2xl px-[18px] py-3 shadow-[0_14px_34px_rgba(60,35,10,0.18)]"
          >
            <p className="font-bold text-sm">Baked this morning</p>
            <p className="text-xs font-semibold text-cocoa-soft mt-0.5">
              Hot buns from 7 AM
            </p>
          </div>
        </motion.div>
      </main>
    </section>
  );
};

export default Hero;

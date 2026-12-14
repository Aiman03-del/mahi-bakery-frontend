import React, { useEffect, useRef } from "react";

// Rolling-pin Lottie loading animation (hand-authored JSON in src/assets).
// The player is lazy-loaded so the homepage bundle stays light; it is only
// fetched when a loading screen actually shows.
const LoadingScreen = ({ variant = "page" }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    let animation = null;
    let cancelled = false;

    Promise.all([
      import("lottie-web/build/player/esm/lottie_light.min.js"),
      import("../assets/loading-rolling-pin.json"),
    ])
      .then(([mod, animationModule]) => {
        const animationData = animationModule.default || animationModule;
        if (cancelled || !containerRef.current) return;
        const lottie = mod.default || mod;
        animation = lottie.loadAnimation({
          container: containerRef.current,
          renderer: "svg",
          loop: true,
          autoplay: true,
          animationData,
        });
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          animation.goToAndStop(36, true);
        }
      })
      .catch(() => {
        // If the player fails to load, the "Loading" text below still shows.
      });

    return () => {
      cancelled = true;
      if (animation) animation.destroy();
    };
  }, []);

  const dots = (
    <span aria-hidden="true" className="text-caramel">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block animate-bounce"
          style={{ animationDelay: `${i * 0.18}s`, animationDuration: "0.9s" }}
        >
          .
        </span>
      ))}
    </span>
  );

  if (variant === "inline") {
    return (
      <span
        role="status"
        aria-label="Loading"
        className="inline-flex items-center gap-2 text-bakery font-semibold"
      >
        <span ref={containerRef} className="inline-block h-10 w-14 shrink-0" />
        <span>
          Loading{dots}
        </span>
      </span>
    );
  }

  const wrapper =
    variant === "full"
      ? "min-h-screen bg-cream flex flex-col items-center justify-center px-4"
      : "flex flex-col items-center justify-center px-4 py-10";

  return (
    <div role="status" aria-label="Loading" className={wrapper}>
      <div ref={containerRef} className="w-56 max-w-[70vw] sm:w-64" />
      <p className="mt-1 font-display text-2xl font-bold text-cocoa">
        Loading{dots}
      </p>
      <p className="mt-1 text-sm text-cocoa-soft">
        Fresh from the oven, just a moment
      </p>
    </div>
  );
};

export default LoadingScreen;

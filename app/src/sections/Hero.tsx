import IsometricHero from "@/components/IsometricHero";
import { ChevronDown } from "lucide-react";

export default function Hero() {
  const scrollToSimulator = () => {
    const el = document.getElementById("simulator");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="hero-section relative w-full" style={{ height: "100vh" }}>
      {/* Three.js canvas container */}
      <IsometricHero />

      {/* Text overlay */}
      <div className="hero-text-overlay absolute inset-0 z-[2] flex flex-col pointer-events-none">
        <div className="max-w-6xl mx-auto px-6 w-full my-auto pt-28 pb-12">
          <div className="max-w-xl">
            <div className="text-muted-gray font-mono-data text-sm mb-5 tracking-wide">
              Accessible · Real-time · Inclusive · Access
            </div>
            <h1 className="font-display text-off-white font-normal text-balance leading-[1.08]"
              style={{ fontSize: "clamp(40px, 8vw, 120px)", letterSpacing: "-2.4px" }}>
              Every Nigerian.<br />Every bank.<br />
              <span className="text-signal-green">One number.</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed max-w-lg" style={{ color: "#888888" }}>
              USSD, WhatsApp and voice banking in five languages.
              Built for the 100 million people fintech forgot.
            </p>
            <div className="mt-10 flex gap-4 pointer-events-auto">
              <button
                onClick={scrollToSimulator}
                className="px-6 py-3 rounded-full text-sm font-medium transition-all hover:scale-[1.03] active:scale-[0.98] shadow-lg"
                style={{ background: "#F5F5F5", color: "#0A0A0A" }}
              >
                Explore the Prototype
              </button>
              <button
                className="px-6 py-3 rounded-full text-sm font-medium transition-all hover:scale-[1.03] border border-off-white/20 text-off-white hover:bg-off-white/5"
              >
                Read the Whitepaper
              </button>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
          <span className="text-[10px] uppercase tracking-widest text-off-white">Scroll</span>
          <ChevronDown className="size-5 text-off-white animate-[float-bounce_2s_ease-in-out_infinite]" />
        </div>
      </div>
    </section>
  );
}

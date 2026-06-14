import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      className="fixed top-1 left-0 right-0 z-50 flex items-center justify-between px-6 transition-all duration-300"
      style={{
        height: 76,
        background: scrolled ? "rgba(10,10,10,0.8)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <div className="size-10 rounded-xl grid place-items-center font-bold text-lg ring-1"
          style={{ background: "rgba(65,105,225,0.2)", color: "#4169E1", borderColor: "rgba(65,105,225,0.3)" }}>
          A
        </div>
        <div>
          <div className="font-display font-bold text-xl leading-none text-off-white">ARIA</div>
          <div className="text-[10px] opacity-80 tracking-wider text-muted-gray">Accessible · Real-time · Inclusive · Access</div>
        </div>
      </div>

      {/* Nav links */}
      <div className="hidden md:flex items-center gap-8">
        {[
          { label: "Product", id: "simulator" },
          { label: "Vision", id: "features" },
          { label: "Impact", id: "impact" },
          { label: "Partners", id: "partnership" },
          { label: "Contact", id: "cta" },
        ].map((link) => (
          <button
            key={link.id}
            onClick={() => scrollTo(link.id)}
            className="text-sm text-off-white/70 hover:text-off-white transition-colors relative group"
          >
            {link.label}
            <span className="absolute -bottom-1 left-0 w-0 h-px bg-signal-green transition-all group-hover:w-full" />
          </button>
        ))}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-1 text-[11px] text-off-white/60 px-3 py-1.5 rounded-full border border-off-white/10 cursor-pointer hover:border-off-white/20 transition">
          EN <ChevronDown className="size-3" />
        </div>
        <button
          onClick={() => scrollTo("simulator")}
          className="px-5 py-2 rounded-full text-sm font-medium transition-all hover:scale-[1.03] active:scale-[0.98]"
          style={{ background: "#F5F5F5", color: "#0A0A0A" }}
        >
          Get Started
        </button>
      </div>
    </nav>
  );
}

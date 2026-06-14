import { useRef, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

const tiers = [
  { name: "Pilot Banks", stat: "3 banks, 12 USSD codes", desc: "Launch with three partner banks covering the most common USSD shortcodes.", accent: "#4169E1" },
  { name: "Tier-2 Rollout", stat: "10+ banks, 50M users", desc: "Expand coverage to tier-2 banks and fintechs with API integrations.", accent: "#00E5A0" },
  { name: "National Scale", stat: "All 22 deposit banks", desc: "Full coverage of Nigeria's deposit money banks. Universal access.", accent: "#FFC107" },
];

export default function Partnership() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!sectionRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); observer.disconnect(); } },
      { threshold: 0.2 }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="partnership"
      ref={sectionRef}
      className="relative w-full py-24"
      style={{ background: "#F5F5F5" }}
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className={`text-center mb-14 transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <h2 className="font-display font-normal text-balance" style={{ fontSize: "clamp(32px, 5vw, 64px)", letterSpacing: "-1.6px", color: "#0A0A0A" }}>
            One API, any bank
          </h2>
          <p className="mt-3 max-w-xl mx-auto" style={{ color: "#888" }}>
            Plaid-style abstraction layer over Nigeria's banking infrastructure.
          </p>
        </div>

        {/* Tier cards */}
        <div className={`grid md:grid-cols-3 gap-6 transition-all duration-700 delay-200 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className="rounded-2xl border p-6 transition-all duration-300 hover:shadow-lg group cursor-default"
              style={{ background: "#1E1E1E", borderColor: `${tier.accent}44` }}
            >
              <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: tier.accent }}>
                {tier.name}
              </div>
              <div className="font-mono-data font-normal text-3xl mb-3" style={{ color: "#F5F5F5" }}>
                {tier.stat}
              </div>
              <p className="text-sm mb-4 leading-relaxed" style={{ color: "#888" }}>
                {tier.desc}
              </p>
              <button className="flex items-center gap-1 text-sm font-medium transition-all group-hover:gap-2" style={{ color: tier.accent }}>
                Learn more <ArrowRight className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useRef, useEffect, useState } from "react";

const stats = [
  { v: "$1.1T", l: "SSA mobile money volume" },
  { v: "29M", l: "Nigerians with disability" },
  { v: "4.25M", l: "Visually impaired Nigerians" },
  { v: "0", l: "Accessible solutions before Aria" },
];

export default function Impact() {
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
      id="impact"
      ref={sectionRef}
      className="relative w-full py-24"
      style={{ background: "#0A0A0A" }}
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left text */}
          <div className={`transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <h2 className="font-display font-normal text-off-white text-balance"
              style={{ fontSize: "clamp(32px, 5vw, 64px)", letterSpacing: "-1.6px" }}>
              A platform for<br />everyone
            </h2>
            <p className="mt-6 text-lg leading-relaxed max-w-lg" style={{ color: "#888" }}>
              From the unbanked in rural Kebbi to traders in Onitsha.
              No smartphone required. No data needed. Just one number.
            </p>
          </div>

          {/* Right stats */}
          <div className={`grid grid-cols-2 gap-4 transition-all duration-700 delay-200 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            {stats.map((s, i) => (
              <div
                key={i}
                className="rounded-2xl border p-6"
                style={{ background: "#1E1E1E", borderColor: "#333" }}
              >
                <div className="font-mono-data font-normal" style={{ fontSize: "clamp(32px, 4vw, 48px)", color: "#00E5A0" }}>
                  {s.v}
                </div>
                <div className="text-sm mt-2" style={{ color: "#888" }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

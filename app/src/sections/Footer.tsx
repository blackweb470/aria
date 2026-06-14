import { ArrowRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative w-full py-14" style={{ background: "#0A0A0A", borderTop: "1px solid #1E1E1E" }}>
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo & tagline */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="size-9 rounded-lg grid place-items-center font-bold text-sm ring-1"
                style={{ background: "linear-gradient(to bottom right, rgba(255,255,255,0.2), rgba(255,255,255,0.1))", borderColor: "rgba(255,255,255,0.1)" }}>
                A
              </div>
              <span className="font-display font-bold text-lg text-off-white">ARIA</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "#888" }}>
              Universal access to financial infrastructure.
            </p>
          </div>

          {/* Product links */}
          <div>
            <div className="text-[10px] uppercase tracking-[0.15em] mb-3 font-medium" style={{ color: "#888", opacity: 0.7 }}>Product</div>
            <ul className="space-y-2 text-xs" style={{ color: "#888" }}>
              {["Overview", "Simulator", "Pricing", "Security"].map((item) => (
                <li key={item} className="hover:text-off-white transition cursor-default">{item}</li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <div className="text-[10px] uppercase tracking-[0.15em] mb-3 font-medium" style={{ color: "#888", opacity: 0.7 }}>Company</div>
            <ul className="space-y-2 text-xs" style={{ color: "#888" }}>
              {["About", "Careers", "Blog", "Contact"].map((item) => (
                <li key={item} className="hover:text-off-white transition cursor-default">{item}</li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <div className="text-[10px] uppercase tracking-[0.15em] mb-3 font-medium" style={{ color: "#888", opacity: 0.7 }}>Stay updated</div>
            <div className="flex items-center gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 rounded-full text-xs bg-transparent border outline-none transition focus:border-cobalt"
                style={{ borderColor: "#333", color: "#F5F5F5" }}
              />
              <button className="size-9 rounded-full grid place-items-center transition hover:scale-105"
                style={{ background: "#F5F5F5", color: "#0A0A0A" }}>
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-6 text-center font-mono-data text-[10px] tracking-wider" style={{ color: "#888", borderTop: "1px solid #1E1E1E" }}>
          &copy; 2025 Aria. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

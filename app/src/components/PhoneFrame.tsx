import { type ReactNode } from "react";

interface PhoneFrameProps {
  children: ReactNode;
  label: string;
}

export default function PhoneFrame({ children, label }: PhoneFrameProps) {
  return (
    <div className="relative mx-auto" style={{ width: 320 }}>
      {/* Side buttons */}
      <div className="absolute -left-[3px] top-28 w-[3px] h-7 rounded-l-sm" style={{ background: "oklch(0.3 0.01 160)" }} />
      <div className="absolute -left-[3px] top-40 w-[3px] h-12 rounded-l-sm" style={{ background: "oklch(0.3 0.01 160)" }} />
      <div className="absolute -right-[3px] top-32 w-[3px] h-16 rounded-r-sm" style={{ background: "oklch(0.3 0.01 160)" }} />
      {/* Label */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase z-10 shadow-lg"
        style={{ background: "#F5F5F5", color: "#0A0A0A" }}>
        {label}
      </div>
      {/* Outer bezel */}
      <div className="rounded-[3rem] p-[10px] shadow-2xl"
        style={{ background: "linear-gradient(to bottom, oklch(0.35 0.01 160), oklch(0.22 0.01 160), oklch(0.15 0.01 160))" }}>
        {/* Inner bezel */}
        <div className="rounded-[2.5rem] p-[3px]" style={{ background: "oklch(0.1 0.01 160)" }}>
          <div className="rounded-[2.35rem] overflow-hidden relative" style={{ height: 600 }}>
            {/* Dynamic Island / Notch */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-[26px] rounded-[20px] z-20 flex items-center justify-center gap-1.5"
              style={{ background: "oklch(0.05 0.01 160)" }}>
              <div className="w-2 h-2 rounded-full" style={{ background: "oklch(0.15 0.01 160)", boxShadow: "0 0 0 1px oklch(0.4 0.01 160)" }} />
              <div className="w-12 h-2 rounded-full" style={{ background: "oklch(0.08 0.01 160)" }} />
            </div>
            {/* Screen edge glow */}
            <div className="absolute inset-0 rounded-[2.35rem] pointer-events-none" style={{ boxShadow: "inset 0 0 0 3px oklch(1 0 0/0.03)" }} />
            <div className="absolute inset-0 pt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useRef, useEffect, useState } from "react";

export default function CTA() {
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

  // Inject characters into cube faces
  useEffect(() => {
    const text = "ARIA";
    const faces = [".face-front", ".face-back", ".face-right", ".face-left", ".face-top", ".face-bottom"];
    faces.forEach((face, faceIndex) => {
      const el = document.querySelector(face);
      if (!el) return;
      el.innerHTML = "";
      for (let i = 0; i < 4; i++) {
        const charIndex = (faceIndex * 4 + i) % text.length;
        const span = document.createElement("span");
        span.textContent = text[charIndex];
        span.style.display = "inline-block";
        span.style.width = "25%";
        span.style.textAlign = "center";
        el.appendChild(span);
      }
    });
  }, []);

  return (
    <section
      id="cta"
      ref={sectionRef}
      className="relative w-full py-24 overflow-hidden"
      style={{ background: "#0A0A0A" }}
    >
      <div className={`max-w-4xl mx-auto px-6 flex flex-col items-center transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
        {/* 3D Perspective Cube */}
        <div
          className="perspective-container"
          style={{
            perspective: "1200px",
            width: "100%",
            height: 400,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            className="cube-wrapper"
            style={{
              width: 300,
              height: 300,
              position: "relative",
              transformStyle: "preserve-3d",
              animation: "rotate-cube 12s linear infinite",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.animation = "rotate-cube 4s linear infinite";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.animation = "rotate-cube 12s linear infinite";
            }}
          >
            {[
              { cls: "face-front", tf: "translateZ(150px)" },
              { cls: "face-back", tf: "rotateY(180deg) translateZ(150px)" },
              { cls: "face-right", tf: "rotateY(90deg) translateZ(150px)" },
              { cls: "face-left", tf: "rotateY(-90deg) translateZ(150px)" },
              { cls: "face-top", tf: "rotateX(90deg) translateZ(150px)" },
              { cls: "face-bottom", tf: "rotateX(-90deg) translateZ(150px)" },
            ].map((face) => (
              <div
                key={face.cls}
                className={`cube-face ${face.cls}`}
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Geist Sans', system-ui, sans-serif",
                  fontSize: 80,
                  fontWeight: 400,
                  color: "#F5F5F5",
                  backfaceVisibility: "visible",
                  background: "rgba(10, 10, 10, 0.8)",
                  border: "1px solid rgba(0, 229, 160, 0.2)",
                  transform: face.tf,
                }}
              />
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <a
          href="https://docs.google.com/forms/d/e/1FAIpQLSdp7w4WTOudbCi1r3HM6U7ot-gSHnyOrWdinuDuW9x7bR14hg/viewform?usp=dialog"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 px-8 py-4 rounded-full text-base font-medium transition-all hover:scale-105 active:scale-[0.98] inline-block"
          style={{
            background: "#F5F5F5",
            color: "#0A0A0A",
            boxShadow: "0 0 40px rgba(0, 229, 160, 0.2)",
            textDecoration: "none",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.boxShadow = "0 0 60px rgba(0, 229, 160, 0.4)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.boxShadow = "0 0 40px rgba(0, 229, 160, 0.2)";
          }}
        >
          Join the Waitlist
        </a>
      </div>
    </section>
  );
}

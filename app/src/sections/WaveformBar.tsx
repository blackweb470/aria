export default function WaveformBar() {
  return (
    <svg
      className="w-full h-1 block"
      viewBox="0 0 300 10"
      preserveAspectRatio="none"
      style={{ position: "fixed", top: 0, left: 0, zIndex: 60 }}
    >
      <path
        className=""
        d="M0,5 L10,0 L20,5 L30,10 L40,5 L50,0 L60,5 L70,10 L80,5 L90,0 L100,5 L110,10 L120,5 L130,0 L140,5 L150,10 L160,5 L170,0 L180,5 L190,10 L200,5 L210,0 L220,5 L230,10 L240,5 L250,0 L260,5 L270,10 L280,5 L290,0 L300,5"
        fill="none"
        stroke="#00E5A0"
        strokeWidth="2"
        strokeDasharray="600"
        strokeDashoffset="600"
        style={{ animation: "draw-wave 3s linear infinite" }}
      />
    </svg>
  );
}

import { useLenis } from "@/hooks/use-lenis";
import WaveformBar from "@/sections/WaveformBar";
import Navigation from "@/sections/Navigation";
import Hero from "@/sections/Hero";
import Simulator from "@/sections/Simulator";
import Features from "@/sections/Features";
import Impact from "@/sections/Impact";
import Partnership from "@/sections/Partnership";
import CTA from "@/sections/CTA";
import Footer from "@/sections/Footer";

export default function App() {
  useLenis();

  return (
    <>
      <WaveformBar />
      <Navigation />
      <main>
        <Hero />
        <Simulator />
        <Features />
        <Impact />
        <Partnership />
        <CTA />
      </main>
      <Footer />
    </>
  );
}

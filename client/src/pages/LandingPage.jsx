import { motion } from "framer-motion";
import Navbar from "../components/layout/Navbar";
import CinematicBackground from "../components/effects/CinematicBackground";
import LuxuryButton from "../components/ui/LuxuryButton";

function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <CinematicBackground />
      <Navbar />

      <section className="relative z-10 flex min-h-screen flex-col justify-center px-6 pt-24 lg:px-10">
        <motion.p
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="mb-3 text-center text-xs uppercase tracking-[0.7em] text-[#a8171f]"
        >
          Anthem Society
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1 }}
          className="anthem-title mx-auto max-w-[1550px] text-center text-[21vw] leading-[0.78] tracking-[-0.08em] sm:text-[18vw] lg:text-[11.6vw]"
        >
          THE ART OF
          <span className="block text-[#8f171b]">IMMORTAL</span>
          CREATION
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 1 }}
          className="mx-auto mt-6 max-w-5xl text-center text-lg leading-relaxed text-white/55 md:text-2xl"
        >
          Anthem is a cinematic kingdom for musicians, designers, producers,
          and visionaries to build legendary identities, showcase art, and shape
          their own creative empire.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 1 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-5"
        >
          <LuxuryButton to="/auth">Enter Anthem</LuxuryButton>
          <LuxuryButton to="/explore" variant="secondary">
            Explore Artists
          </LuxuryButton>
        </motion.div>
      </section>
    </main>
  );
}

export default LandingPage;
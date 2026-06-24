import Navbar from "./Navbar";
import CinematicBackground from "../effects/CinematicBackground";

function PageShell({ children }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <CinematicBackground />
      <Navbar />
      <section className="relative z-10 min-h-screen px-6 pt-28 lg:px-10">
        {children}
      </section>
    </main>
  );
}

export default PageShell;
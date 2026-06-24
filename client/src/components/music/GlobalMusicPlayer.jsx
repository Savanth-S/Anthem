import { Pause, Play, X, Music } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useMusicPlayer } from "../../context/MusicPlayerContext";

function GlobalMusicPlayer() {
  const {
    audioRef,
    currentTrack,
    isPlaying,
    togglePlay,
    stopTrack,
    setIsPlaying,
  } = useMusicPlayer();

  return (
    <>
      <audio
        ref={audioRef}
        src={currentTrack?.url || ""}
        onEnded={() => setIsPlaying(false)}
      />

      <AnimatePresence>
        {currentTrack && (
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            className="fixed bottom-6 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 overflow-hidden rounded-[1.75rem] border border-white/10 bg-black/80 p-4 text-white shadow-[0_0_80px_rgba(151,27,32,.35)] backdrop-blur-2xl"
          >
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_center,rgba(151,27,32,.55),rgba(0,0,0,.9)_70%)]">
                <Music className="text-white/80" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-[0.35em] text-[#a8171f]">
                  Now Playing
                </p>

                <h3 className="anthem-title mt-1 truncate text-3xl tracking-[-0.05em]">
                  {currentTrack.title}
                </h3>

                <p className="truncate text-sm text-white/40">
                  {currentTrack.artistName || "Anthem Artist"}
                </p>
              </div>

              <button
                onClick={togglePlay}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#971b20] transition hover:bg-[#b6252b]"
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} fill="white" />}
              </button>

              <button
                onClick={stopTrack}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/50 transition hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default GlobalMusicPlayer;
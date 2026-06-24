import {
  createContext,
  useContext,
  useRef,
  useState,
} from "react";

const MusicPlayerContext = createContext();

export const MusicPlayerProvider = ({ children }) => {
  const audioRef = useRef(null);

  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const playTrack = (track) => {
    setCurrentTrack(track);

    setTimeout(() => {
      audioRef.current?.play();
      setIsPlaying(true);
    }, 100);
  };

  const togglePlay = () => {
    if (!audioRef.current || !currentTrack) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const stopTrack = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
    setCurrentTrack(null);
  };

  return (
    <MusicPlayerContext.Provider
      value={{
        audioRef,
        currentTrack,
        isPlaying,
        playTrack,
        togglePlay,
        stopTrack,
        setIsPlaying,
      }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
};

export const useMusicPlayer = () => useContext(MusicPlayerContext);
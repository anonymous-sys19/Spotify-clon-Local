import { useState, useEffect, type RefObject } from "react";
import type { MediaItem } from "../types";

interface PlayerProps {
  currentTrack: MediaItem | null;
  audioRef: RefObject<HTMLAudioElement>;
  nextTrack: () => void;
  prevTrack: () => void;
}

const Player: React.FC<PlayerProps> = ({
  currentTrack,
  audioRef,
  nextTrack,
  prevTrack,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      const updateProgress = () => {
        if (audioRef.current) {
          setProgress(
            (audioRef.current.currentTime / audioRef.current.duration) * 100
          );
          setCurrentTime(audioRef.current.currentTime);
          setDuration(audioRef.current.duration);
        }
      };
      audioRef.current.addEventListener("timeupdate", updateProgress);
      audioRef.current.addEventListener("loadedmetadata", updateProgress);
      return () => {
        audioRef.current?.removeEventListener("timeupdate", updateProgress);
        audioRef.current?.removeEventListener("loadedmetadata", updateProgress);
      };
    }
  }, [audioRef]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current
          .play()
          .catch((err) => console.error("Playback error:", err));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime =
        (parseFloat(e.target.value) / 100) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress(parseFloat(e.target.value));
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newVolume = parseFloat(e.target.value) / 100;
      audioRef.current.volume = newVolume;
      setVolume(newVolume);
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#181818] p-4 flex items-center justify-between">
      <div className="flex items-center w-1/4">
        {currentTrack?.cover ? (
          <img
            src={`data:image/png;base64,${currentTrack.cover}`}
            alt="cover"
            className="w-14 h-14 mr-4 rounded"
          />
        ) : (
          <div className="w-14 h-14 bg-gray-700 mr-4 rounded" />
        )}
        <div>
          <p className="font-semibold text-sm">
            {currentTrack?.title || "No track selected"}
          </p>
          <p className="text-xs text-gray-400">
            {currentTrack?.artist || "Unknown"}
          </p>
        </div>
      </div>
      <div className="flex flex-col items-center w-1/2">
        <div className="flex items-center space-x-4">
          <button
            onClick={prevTrack}
            className="text-gray-300 hover:text-white"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 6h2v12H6zm3 0h12v12H9z" />
            </svg>
          </button>
          <button
            onClick={togglePlay}
            className="text-white bg-[#1DB954] rounded-full p-2 hover:bg-[#1ed760]"
          >
            {isPlaying ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
          <button
            onClick={nextTrack}
            className="text-gray-300 hover:text-white"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M16 6h2v12h-2zm-12 0h12v12H4z" />
            </svg>
          </button>
        </div>
        <div className="w-full mt-2 flex items-center space-x-2">
          <span className="text-xs text-gray-400">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            value={progress}
            onChange={handleProgressChange}
            className="w-full progress-bar"
            min="0"
            max="100"
          />
          <span className="text-xs text-gray-400">{formatTime(duration)}</span>
        </div>
      </div>
      <div className="w-1/4 flex items-center justify-end">
        <svg
          className="w-5 h-5 text-gray-300 mr-2"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
        </svg>
        <input
          type="range"
          value={volume * 100}
          onChange={handleVolumeChange}
          className="w-20 progress-bar"
          min="0"
          max="100"
        />
      </div>
      <audio ref={audioRef} hidden />
    </div>
  );
};

export default Player;

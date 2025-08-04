import { useState } from "react";
import type { MediaItem, Playlist } from "../types";

interface TrackListProps {
  media: MediaItem[];
  playTrack: (track: MediaItem) => void;
  playlists: Playlist[];
  setPlaylists: (playlists: Playlist[]) => void;
}

const TrackList: React.FC<TrackListProps> = ({
  media,
  playTrack,
  playlists,
  setPlaylists,
}) => {
  const [showPlaylistMenu, setShowPlaylistMenu] = useState<string | null>(null);

  const addTrackToPlaylist = (playlistName: string, trackPath: string) => {
    fetch(
      `http://localhost:8000/playlists/${encodeURIComponent(
        playlistName
      )}/tracks`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: trackPath }),
      }
    )
      .then((res) => {
        if (!res.ok) {
          return res.json().then((err) => {
            throw new Error(err.detail || "Unknown error");
          });
        }
        return res.json();
      })
      .then(() => {
        const playlist = playlists.find((p) => p.name === playlistName);
        if (playlist && !playlist.tracks.includes(trackPath)) {
          const updatedPlaylist = {
            ...playlist,
            tracks: [...playlist.tracks, trackPath],
          };
          setPlaylists(
            playlists.map((p) =>
              p.name === playlistName ? updatedPlaylist : p
            )
          );
        }
        setShowPlaylistMenu(null);
      })
      .catch((err) => console.error("Error adding track to playlist:", err));
  };

  return (
    <div>
      <div className="grid grid-cols-1 gap-2">
        {media.map((item) => (
          <div
            key={item.path}
            className="flex items-center p-2 bg-[#212121] rounded cursor-pointer hover:bg-[#2a2a2a] transition"
          >
            <div
              className="flex-1 flex items-center"
              onClick={() => playTrack(item)}
            >
              {item.cover ? (
                <img
                  src={`data:image/png;base64,${item.cover}`}
                  alt="cover"
                  className="w-12 h-12 mr-4 rounded"
                />
              ) : (
                <div className="w-12 h-12 bg-gray-700 mr-4 rounded" />
              )}
              <div>
                <p className="font-semibold text-sm">{item.title}</p>
                <p className="text-xs text-gray-400">
                  {item.artist || "Unknown"}
                </p>
              </div>
            </div>
            <div className="relative">
              <button
                className="text-gray-400 hover:text-[#1DB954]"
                onClick={() =>
                  setShowPlaylistMenu(
                    showPlaylistMenu === item.path ? null : item.path
                  )
                }
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm0-14c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79-4-4-4z" />
                </svg>
              </button>
              {showPlaylistMenu === item.path && (
                <div className="absolute right-0 mt-2 w-48 bg-[#282828] rounded shadow-lg z-10">
                  <ul>
                    {playlists.length > 0 ? (
                      playlists.map((pl) => (
                        <li
                          key={pl.name}
                          className="px-4 py-2 text-gray-300 hover:bg-[#2a2a2a] cursor-pointer"
                          onClick={() => addTrackToPlaylist(pl.name, item.path)}
                        >
                          {pl.name}
                        </li>
                      ))
                    ) : (
                      <li className="px-4 py-2 text-gray-400">
                        No playlists available
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrackList;

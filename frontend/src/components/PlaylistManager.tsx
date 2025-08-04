import { useState } from "react";
import type { MediaItem, Playlist } from "../types";

interface PlaylistManagerProps {
  playlists: Playlist[];
  setPlaylists: (playlists: Playlist[]) => void;
  setCurrentPlaylist: (playlist: Playlist | null) => void;
  media: MediaItem[];
  playTrack: (track: MediaItem) => void;
  onClose: () => void;
}

const PlaylistManager: React.FC<PlaylistManagerProps> = ({
  playlists,
  setPlaylists,
  setCurrentPlaylist,
  media,
  playTrack,
  onClose,
}) => {
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(
    null
  );

  const createPlaylist = () => {
    if (newPlaylistName) {
      const newPlaylist = { name: newPlaylistName, tracks: [] };
      fetch("http://localhost:8000/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPlaylist),
      })
        .then((res) => {
          if (!res.ok) {
            return res.json().then((err) => {
              throw new Error(err.detail || "Unknown error");
            });
          }
          return res.json();
        })
        .then(() => {
          setPlaylists([...playlists, newPlaylist]);
          setNewPlaylistName("");
        })
        .catch((err) => console.error("Error creating playlist:", err));
    }
  };

  const deletePlaylist = (name: string) => {
    fetch(`http://localhost:8000/playlists/${encodeURIComponent(name)}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) {
          return res.json().then((err) => {
            throw new Error(err.detail || "Unknown error");
          });
        }
        return res.json();
      })
      .then(() => {
        setPlaylists(playlists.filter((p) => p.name !== name));
        if (selectedPlaylist?.name === name) {
          setSelectedPlaylist(null);
          setCurrentPlaylist(null);
        }
      })
      .catch((err) => console.error("Error deleting playlist:", err));
  };

  const removeTrackFromPlaylist = (playlistName: string, trackPath: string) => {
    fetch(
      `http://localhost:8000/playlists/${encodeURIComponent(
        playlistName
      )}/tracks/${encodeURIComponent(trackPath)}`,
      { method: "DELETE" }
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
        if (playlist) {
          const updatedPlaylist = {
            ...playlist,
            tracks: playlist.tracks.filter((t) => t !== trackPath),
          };
          setPlaylists(
            playlists.map((p) =>
              p.name === playlistName ? updatedPlaylist : p
            )
          );
          if (selectedPlaylist?.name === playlistName) {
            setSelectedPlaylist(updatedPlaylist);
            setCurrentPlaylist(updatedPlaylist);
          }
        }
      })
      .catch((err) =>
        console.error("Error removing track from playlist:", err)
      );
  };

  return (
    <div className="modal fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="modal-content bg-[#1e1e1e] p-6 rounded-lg shadow-lg w-full max-w-lg relative overflow-y-auto max-h-[90vh]">
        {/* Botón de cierre */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
          aria-label="Close"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Crear Playlist */}
        <h2 className="text-xl font-semibold text-white mb-4">
          Manage Playlists
        </h2>
        <input
          type="text"
          value={newPlaylistName}
          onChange={(e) => setNewPlaylistName(e.target.value)}
          className="bg-[#212121] text-white p-2 rounded-full w-full focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          placeholder="New Playlist"
        />
        <button
          onClick={createPlaylist}
          className="bg-[#1DB954] text-black p-2 rounded-full mt-2 w-full font-semibold hover:bg-[#1ed760] transition"
        >
          Create Playlist
        </button>

        {/* Lista de playlists */}
        <ul className="mt-4 space-y-1">
          {playlists.map((pl) => (
            <li key={pl.name} className="flex items-center justify-between">
              <span
                className="text-gray-300 hover:text-white cursor-pointer flex-1"
                onClick={() => {
                  setSelectedPlaylist(pl);
                  setCurrentPlaylist(pl);
                }}
              >
                {pl.name}
              </span>
              <button
                onClick={() => deletePlaylist(pl.name)}
                className="text-gray-400 hover:text-red-500 ml-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M6 6l12 12m0-12L6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>

        {/* Tracks dentro de una playlist */}
        {selectedPlaylist && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-white mb-2">
              {selectedPlaylist.name}
            </h3>
            <ul className="space-y-1">
              {selectedPlaylist.tracks.map((trackPath) => {
                const track = media.find((m) => m.path === trackPath);
                return (
                  <li
                    key={trackPath}
                    className="flex items-center justify-between"
                  >
                    <span
                      className="text-gray-400 hover:text-white cursor-pointer flex-1"
                      onClick={() => track && playTrack(track)}
                    >
                      {track?.title || trackPath}
                    </span>
                    <button
                      onClick={() =>
                        removeTrackFromPlaylist(
                          selectedPlaylist.name,
                          trackPath
                        )
                      }
                      className="text-gray-400 hover:text-red-500 ml-2"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M6 6l12 12m0-12L6 18" />
                      </svg>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaylistManager;

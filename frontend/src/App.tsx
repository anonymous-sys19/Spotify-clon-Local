// App.tsx
import { useState, useEffect, useRef } from "react";
import TrackList from "./components/TrackList";
import PlaylistManager from "./components/PlaylistManager"; // This import will still be needed but rendered differently
import SettingsMenu from "./components/SettingsMenu";
import Player from "./components/Player";
import SearchBar from "./components/SearchBar";
import type { MediaItem, Recommendation, Playlist } from "./types";

const App: React.FC = () => {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [filteredMedia, setFilteredMedia] = useState<MediaItem[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [currentTrack, setCurrentTrack] = useState<MediaItem | null>(null);
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist | null>(null);
  const [view, setView] = useState<
    | "home"
    | "tracks"
    | "recommendations"
    | "search"
    | "subdir"
    | "playlistTracks"
  >("home"); // Added 'playlistTracks' view
  const [selectedSubdir, setSelectedSubdir] = useState<Recommendation | null>(
    null
  );
  const [showSettings, setShowSettings] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Removed showPlaylistModal state

  useEffect(() => {
    fetchMedia();
    fetchRecommendations();
    fetchPlaylists();
  }, []);

  const fetchMedia = () => {
    fetch("http://localhost:8000/media")
      .then((res) => res.json())
      .then((data) => {
        setMedia(data);
        if (view !== "search" && view !== "playlistTracks" && view !== "subdir")
          setFilteredMedia(data); // Adjust initial filter based on new views
      })
      .catch((err) => console.error("Error fetching media:", err));
  };

  const fetchRecommendations = () => {
    fetch("http://localhost:8000/recommendations")
      .then((res) => res.json())
      .then((data) => setRecommendations(data))
      .catch((err) => console.error("Error fetching recommendations:", err));
  };

  const fetchPlaylists = () => {
    fetch("http://localhost:8000/playlists")
      .then((res) => res.json())
      .then((data) => setPlaylists(data))
      .catch((err) => console.error("Error fetching playlists:", err));
  };

  const playTrack = (track: MediaItem) => {
    setCurrentTrack(track);
    if (audioRef.current) {
      audioRef.current.src = `http://localhost:8000/media/stream/${encodeURIComponent(
        track.path
      )}`;
      audioRef.current
        .play()
        .catch((err) => console.error("Playback error:", err));
    }
  };

  const nextTrack = () => {
    if (!currentPlaylist || !currentTrack) return;
    const currentIndex = currentPlaylist.tracks.indexOf(currentTrack.path);
    if (currentIndex < currentPlaylist.tracks.length - 1) {
      const nextTrack = media.find(
        (item) => item.path === currentPlaylist.tracks[currentIndex + 1]
      );
      if (nextTrack) playTrack(nextTrack);
    }
  };

  const prevTrack = () => {
    if (!currentPlaylist || !currentTrack) return;
    const currentIndex = currentPlaylist.tracks.indexOf(currentTrack.path);
    if (currentIndex > 0) {
      const prevTrack = media.find(
        (item) => item.path === currentPlaylist.tracks[currentIndex - 1]
      );
      if (prevTrack) playTrack(prevTrack);
    }
  };

  const handleSearch = (query: string) => {
    setView("search");
    if (!query) {
      setFilteredMedia(media);
      return;
    }
    const lowerQuery = query.toLowerCase();
    setFilteredMedia(
      media.filter(
        (item) =>
          item.title.toLowerCase().includes(lowerQuery) ||
          (item.artist && item.artist.toLowerCase().includes(lowerQuery)) ||
          (item.album && item.album.toLowerCase().includes(lowerQuery))
      )
    );
  };

  return (
    <div className="min-h-screen flex bg-[#121212]">
      <div className="w-60 p-4 bg-[#000000] fixed h-full overflow-y-auto">
        <h1 className="text-2xl font-bold text-[#1DB954] mb-6">
          Local Spotify
        </h1>
        <nav>
          <ul>
            <li className="mb-2">
              <button
                className={`w-full text-left nav-item flex items-center p-2 rounded ${
                  view === "home" ? "active" : ""
                }`}
                onClick={() => setView("home")}
              >
                <svg
                  className="w-6 h-6 mr-2"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm0-14c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79-4-4-4z" />
                </svg>
                Home
              </button>
            </li>
            <li className="mb-2">
              <button
                className={`w-full text-left nav-item flex items-center p-2 rounded ${
                  view === "tracks" ? "active" : ""
                }`}
                onClick={() => {
                  setView("tracks");
                  setFilteredMedia(media);
                  setSelectedSubdir(null);
                  setCurrentPlaylist(null); // Clear current playlist when viewing all tracks
                }}
              >
                <svg
                  className="w-6 h-6 mr-2"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
                Tracks
              </button>
            </li>
            <li className="mb-2">
              <button
                className={`w-full text-left nav-item flex items-center p-2 rounded ${
                  view === "recommendations" ? "active" : ""
                }`}
                onClick={() => {
                  setView("recommendations");
                  setSelectedSubdir(null);
                  setCurrentPlaylist(null); // Clear current playlist
                }}
              >
                <svg
                  className="w-6 h-6 mr-2"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zM10 17l5-5-5-5v10z" />
                </svg>
                Recommendations
              </button>
            </li>
            <li className="mb-2">
              <button
                className="w-full text-left nav-item flex items-center p-2 rounded"
                onClick={() => setShowSettings(true)}
              >
                <svg
                  className="w-6 h-6 mr-2"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.06-.94l2.03-1.58a.5.5 0 00.12-.65l-2-3.46a.5.5 0 00-.61-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.5.5 0 00-.49-.41h-4a.5.5 0 00-.49.41l-.36 2.54c-.59.24-1.13.56-1.62.94l-2.39-.96a.5.5 0 00-.61.22l-2 3.46a.5.5 0 00.12.65l2.03 1.58c-.04.3-.06.61-.06.94s.02.64.06.94l-2.03 1.58a.5.5 0 00-.12.65l2 3.46a.5.5 0 00.61.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54a.5.5 0 00.49.41h4a.5.5 0 00.49-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96a.5.5 0 00.61-.22l2-3.46a.5.5 0 00-.12-.65l-2.03-1.58zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z" />
                </svg>
                Settings
              </button>
            </li>
          </ul>
          <h2 className="text-lg font-semibold text-gray-300 mt-6 mb-2">
            Your Playlists
          </h2>
          <ul>
            {playlists.map((pl) => (
              <li key={pl.name} className="mb-1">
                <button
                  className={`w-full text-left nav-item flex items-center p-2 rounded ${
                    currentPlaylist?.name === pl.name ? "active" : ""
                  }`}
                  onClick={() => {
                    setView("playlistTracks");
                    setCurrentPlaylist(pl);
                    // Filter media to only include tracks from the selected playlist
                    const playlistMedia = media.filter((item) =>
                      pl.tracks.includes(item.path)
                    );
                    setFilteredMedia(playlistMedia);
                  }}
                >
                  {pl.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="flex-1 ml-60 p-6">
        <SearchBar onSearch={handleSearch} />
        {media.length === 0 && view !== "search" && (
          <div className="text-center text-gray-400 mt-10">
            <p className="text-xl">No media found</p>
            <p>Add a directory in Settings to start enjoying your music!</p>
          </div>
        )}
        {media.length > 0 && view === "home" && (
          <>
            <h2 className="text-xl font-semibold mb-4">Recommendations</h2>
            <ul className="mb-6">
              {recommendations.map((rec) => (
                <li
                  key={rec.path}
                  className="py-1 text-gray-300 hover:text-white cursor-pointer"
                  onClick={() => {
                    setView("subdir");
                    setSelectedSubdir(rec);
                    setFilteredMedia(rec.tracks);
                    setCurrentPlaylist({
                      name: rec.name,
                      tracks: rec.tracks.map((t) => t.path),
                    });
                  }}
                >
                  {rec.name}
                </li>
              ))}
            </ul>
          </>
        )}
        {media.length > 0 && view === "tracks" && (
          <>
            <h2 className="text-xl font-semibold mb-4">Tracks</h2>
            <TrackList
              media={filteredMedia}
              playTrack={playTrack}
              playlists={playlists}
              setPlaylists={setPlaylists}
            />
          </>
        )}
        {media.length > 0 && view === "recommendations" && (
          <>
            <h2 className="text-xl font-semibold mb-4">Recommendations</h2>
            <ul className="mb-6">
              {recommendations.map((rec) => (
                <li
                  key={rec.path}
                  className="py-1 text-gray-300 hover:text-white cursor-pointer"
                  onClick={() => {
                    setView("subdir");
                    setSelectedSubdir(rec);
                    setFilteredMedia(rec.tracks);
                    setCurrentPlaylist({
                      name: rec.name,
                      tracks: rec.tracks.map((t) => t.path),
                    });
                  }}
                >
                  {rec.name}
                </li>
              ))}
            </ul>
          </>
        )}
        {media.length > 0 && view === "subdir" && selectedSubdir && (
          <>
            <h2 className="text-xl font-semibold mb-4">
              {selectedSubdir.name}
            </h2>
            <TrackList
              media={filteredMedia}
              playTrack={playTrack}
              playlists={playlists}
              setPlaylists={setPlaylists}
            />
          </>
        )}
        {view === "search" && (
          <>
            <h2 className="text-xl font-semibold mb-4">Search Results</h2>
            <TrackList
              media={filteredMedia}
              playTrack={playTrack}
              playlists={playlists}
              setPlaylists={setPlaylists}
            />
          </>
        )}
        {media.length > 0 && view === "playlistTracks" && currentPlaylist && (
          <>
            <h2 className="text-xl font-semibold mb-4">
              {currentPlaylist.name}
            </h2>
            <TrackList
              media={filteredMedia} // filteredMedia now contains tracks of the selected playlist
              playTrack={playTrack}
              playlists={playlists}
              setPlaylists={setPlaylists}
            />
          </>
        )}
      </div>
      {showSettings && (
        <SettingsMenu
          onClose={() => setShowSettings(false)}
          onDirectoryAdded={fetchMedia}
          playlists={playlists} // Pass playlists to SettingsMenu
          setPlaylists={setPlaylists} // Pass setPlaylists to SettingsMenu
          setCurrentPlaylist={setCurrentPlaylist} // Pass setCurrentPlaylist to SettingsMenu
          media={media} // Pass media to SettingsMenu
          playTrack={playTrack} // Pass playTrack to SettingsMenu
        />
      )}
      <Player
        currentTrack={currentTrack}
        audioRef={audioRef}
        nextTrack={nextTrack}
        prevTrack={prevTrack}
      />
    </div>
  );
};

export default App;

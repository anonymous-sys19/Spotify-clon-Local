// SettingsMenu.tsx
import { useState } from "react";
// Importa DirectorySelector si lo tienes como un componente separado.
// Si no, la lógica de agregar directorio estará directamente aquí.
import PlaylistManager from "./PlaylistManager";
import type { MediaItem, Playlist } from "../types";

interface SettingsMenuProps {
  onClose: () => void;
  onDirectoryAdded: () => void;
  playlists: Playlist[];
  setPlaylists: (playlists: Playlist[]) => void;
  setCurrentPlaylist: (playlist: Playlist | null) => void;
  media: MediaItem[];
  playTrack: (track: MediaItem) => void;
}

// Define los tipos de vista para el contenido del modal de configuración
type SettingsView =
  | "main"
  | "addDirectory"
  | "managePlaylists"
  | "futureOption";

const SettingsMenu: React.FC<SettingsMenuProps> = ({
  onClose,
  onDirectoryAdded,
  playlists,
  setPlaylists,
  setCurrentPlaylist,
  media,
  playTrack,
}) => {
  const [activeSetting, setActiveSetting] = useState<SettingsView>("main");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleDirectorySelect = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const directoryPath = files[0].webkitRelativePath.split("/")[0];
      const fullPath = `/home/ghostroot/${directoryPath}`; // Ajusta esta ruta si es necesario
      console.log("Selected directory:", fullPath);
      fetch("http://localhost:8000/directories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ directory: fullPath }),
      })
        .then((res) => {
          if (!res.ok) {
            return res.json().then((err) => {
              throw new Error(err.detail || "Unknown error");
            });
          }
          return res.json();
        })
        .then((data) => {
          setError(null);
          setSuccess("Directory added successfully");
          onDirectoryAdded();
          setTimeout(() => setSuccess(null), 3000);
        })
        .catch((err) => {
          console.error("Error adding directory:", err);
          setError(err.message);
        });
    }
  };

  return (
    <div className="modal fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="modal-content bg-[#1e1e1e] p-6 rounded-lg shadow-lg w-full max-w-lg relative overflow-y-auto max-h-[90vh]">
        {/* Botón de cierre del modal principal */}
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

        {/* Botón "Atrás" si no estamos en la vista principal */}
        {activeSetting !== "main" && (
          <button
            onClick={() => setActiveSetting("main")}
            className="absolute top-3 left-3 text-gray-400 hover:text-white flex items-center"
          >
            <svg
              className="w-5 h-5 mr-1"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back
          </button>
        )}

        <h2 className="text-2xl font-bold text-white mb-6 text-center">
          Settings
        </h2>

        {/* Contenido principal del menú de configuración */}
        {activeSetting === "main" && (
          <div className="space-y-4">
            <button
              className="w-full bg-[#282828] text-white p-3 rounded-lg text-lg font-semibold hover:bg-[#3a3a3a] transition"
              onClick={() => setActiveSetting("addDirectory")}
            >
              Add Music Directory
            </button>
            <button
              className="w-full bg-[#282828] text-white p-3 rounded-lg text-lg font-semibold hover:bg-[#3a3a3a] transition"
              onClick={() => setActiveSetting("managePlaylists")}
            >
              Manage Playlists
            </button>
            <button
              className="w-full bg-[#282828] text-white p-3 rounded-lg text-lg font-semibold hover:bg-[#3a3a3a] transition"
              onClick={() => setActiveSetting("futureOption")}
            >
              Future Option (Coming Soon)
            </button>
          </div>
        )}

        {/* Contenido para "Add Music Directory" */}
        {activeSetting === "addDirectory" && (
          <div className="mt-6 p-4 border border-gray-700 rounded-lg">
            <h3 className="text-xl font-semibold text-white mb-4">
              Add Music Directory
            </h3>
            <label className="block text-gray-300 mb-2">
              Select a folder containing your music:
            </label>
            <input
              type="file"
              // @ts-ignore
              webkitdirectory="true"
              directory=""
              onChange={handleDirectorySelect}
              className="bg-[#212121] text-white p-2 rounded-full w-full focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
            {success && (
              <p className="text-green-500 text-sm mt-1">{success}</p>
            )}
          </div>
        )}

        {/* Contenido para "Manage Playlists" */}
        {activeSetting === "managePlaylists" && (
          <div className="mt-6 p-4 border border-gray-700 rounded-lg">
            <h3 className="text-xl font-semibold text-white mb-4">
              Manage Playlists
            </h3>
            <PlaylistManager
              playlists={playlists}
              setPlaylists={setPlaylists}
              setCurrentPlaylist={setCurrentPlaylist}
              media={media}
              playTrack={playTrack}
              onClose={() => {}} // onClose no se usa aquí para cerrar el modal, pero se mantiene por compatibilidad de tipos
            />
          </div>
        )}

        {/* Contenido para "Future Option" (ejemplo) */}
        {activeSetting === "futureOption" && (
          <div className="mt-6 p-4 border border-gray-700 rounded-lg text-center text-gray-400">
            <h3 className="text-xl font-semibold text-white mb-4">
              Future Option
            </h3>
            <p>This section is under development. Stay tuned!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsMenu;

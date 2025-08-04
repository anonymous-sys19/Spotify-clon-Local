import { useState } from "react";

interface DirectorySelectorProps {
  onDirectoryAdded: () => void;
}

const DirectorySelector: React.FC<DirectorySelectorProps> = ({
  onDirectoryAdded,
}) => {
  const [directory, setDirectory] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const addDirectory = () => {
    if (directory) {
      fetch("http://localhost:8000/directories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(directory),
      })
        .then((res) => {
          if (!res.ok) {
            return res.json().then((err) => {
              throw new Error(err.detail);
            });
          }
          return res.json();
        })
        .then((data) => {
          setDirectory("");
          setError(null);
          setSuccess(data.message);
          onDirectoryAdded();
          setTimeout(() => setSuccess(null), 3000);
        })
        .catch((err) => setError(err.message));
    }
  };

  return (
    <div className="mb-4">
      <input
        type="text"
        value={directory}
        onChange={(e) => setDirectory(e.target.value)}
        className="bg-[#212121] text-white p-2 rounded-full w-full focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        placeholder="Add Directory (e.g., /home/ghostroot/Música)"
      />
      <button
        onClick={addDirectory}
        className="bg-[#1DB954] text-black p-2 rounded-full mt-2 w-full font-semibold hover:bg-[#1ed760] transition"
      >
        Add
      </button>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      {success && <p className="text-green-500 text-sm mt-1">{success}</p>}
    </div>
  );
};

export default DirectorySelector;

interface SearchBarProps {
  onSearch: (query: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  return (
    <div className="mb-6">
      <input
        type="text"
        onChange={(e) => onSearch(e.target.value)}
        className="bg-[#212121] text-white p-3 rounded-full w-full max-w-md focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        placeholder="Search songs, artists, albums..."
      />
    </div>
  );
};

export default SearchBar;

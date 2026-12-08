import React from "react";

function SearchBar({ searchQuery = "", setSearchQuery = () => {} }) {
  return (
    
    <div className="rr-search-wrap">
      <input
        type="text"
        className="rr-search-input"
        placeholder="Search to products..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      {searchQuery && (
        <button
          type="button"
          className="rr-search-clear-btn"
          onClick={() => setSearchQuery("")}
        >
          Clear
        </button>
      )}
    </div>
  );
}

export default SearchBar;
import React from "react";

function SearchBar({
  searchTerm,
  setSearchTerm,
  placeholder = "Search products...",
}) {
  return (
    <div className="rr-search-wrap">
      <input
        type="text"
        className="rr-search-input"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        aria-label="Search R&R Menswear products"
      />
      {searchTerm && (
        <button
          type="button"
          className="rr-search-clear-btn"
          onClick={() => setSearchTerm("")}
        >
          Clear
        </button>
      )}
    </div>
  );
}

export default SearchBar;
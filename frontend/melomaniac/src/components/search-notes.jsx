import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useOnClickOutside from "./useOnClickOutside"; // Import your hook
import "../App.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";

const SearchNotes = ({ onClose }) => {
  const [searchInput, setSearchInput] = useState("");
  const navigate = useNavigate();

  // 1. Create a ref for the modal content
  const modalRef = useRef(null);

  // 2. Use your hook to close the modal when clicking outside
  useOnClickOutside(modalRef, onClose);

  // 3. Handle the search submission
  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return; // Don't search if empty

    // Navigate to the note page using the ID
    navigate(`/home/notes/${searchInput}`);

    // Close the modal after searching
    onClose();
  };

  return (
    // The dark background overlay
    <div className="search-overlay">
      <div className="search-modal-content" ref={modalRef}>
        <h2>Looking for a note?</h2>
        <p>
          Enter the secret code to find it. <br /> (P.s The code you got from
          the sender){" "}
        </p>
        <form onSubmit={handleSearch} className="search-modal-form">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="search-modal-input"
            autoFocus // Automatically focus the input when modal opens
          />
          <button type="submit" className="search-modal-button">
              <FontAwesomeIcon icon={faMagnifyingGlass} />
          </button>
        </form>

      </div>
    </div>
  );
};

export default SearchNotes;

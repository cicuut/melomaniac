// src/pages/Home.jsx
import React, { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import "../App";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Home = () => {
  const [user, setUser] = useState(null);
  const [userNotes, setUserNotes] = useState([]);
  const [isListVisible, setIsListVisible] = useState(true);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("published"); // Controls the view
  
  const location = useLocation();
  const navigate = useNavigate();

  // 🔹 1. Decode Token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decodedUser = jwtDecode(token);
        setUser(decodedUser);
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }
  }, []);

  // 🔹 2. Fetch Notes
  useEffect(() => {
    // If we haven't decoded the user yet, don't do anything.
    // If there is no token in localStorage, THEN show login message.
    if (!user) {
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage("Log in to see your notes.");
      }
      setUserNotes([]);
      return;
    }

    const username = user.username;

    const fetchUserNotes = async () => {
      setMessage("Loading notes...");
      setUserNotes([]);

      // ✨ FIX: Remove 'isDraftMode'. Always fetch from the main user endpoint.
      const endpoint = `http://localhost:3000/api/notes/user/${username}`;

      try {
        const res = await fetch(endpoint);
        const contentType = res.headers.get("content-type");

        if (res.ok && contentType?.includes("application/json")) {
          const data = await res.json();
          setUserNotes(data); // Save ALL notes
          setMessage(""); // Clear loading message
        } else {
          console.warn("Invalid response from server when fetching notes.");
          setMessage("Could not load your notes.");
        }
      } catch (err) {
        console.error("Network error fetching user notes:", err);
        setMessage("Network error: could not load notes.");
      }
    };

    fetchUserNotes();
  }, [user]); // Removed location.pathname, strictly depends on user

  // 🔹 Handle clicking a note
  const handleNoteClick = (note) => {
    navigate(`/home/notes/${note._id}`);
  };

  // 🔹 Filter Logic (Client Side)
  const displayedNotes = userNotes.filter((note) => {
    if (activeTab === "draft") {
      return note.isDraft === true; // Show only drafts
    } else {
      // Show published (isDraft is false or undefined)
      return !note.isDraft; 
    }
  });

  return (
    <>
      <h1 className="home-header">
        {user ? `Hi, ${user.username}` : "Please Login"}
      </h1>

      <ul className="home-navbar">
        <li
          className={activeTab === "published" ? "active-tab" : ""}
          onClick={() => setActiveTab("published")}
        >
          <span>Published</span>
        </li>
        <li
          className={activeTab === "draft" ? "active-tab" : ""}
          onClick={() => setActiveTab("draft")}
        >
          <span>Drafts</span>
        </li>
      </ul>

      <div className="content-list">
        {/* Update message logic to use displayedNotes length */}
        {message ? (
          <p className="feedback-message">{message}</p>
        ) : displayedNotes.length === 0 ? (
          <p className="feedback-message">
            You have no {activeTab} notes.
          </p>
        ) : null}

        <div className="published-notes">
          {isListVisible && displayedNotes.length > 0 && (
            <ul className="notes-list">
              {/* ✨ FIX: Map over 'displayedNotes', not 'userNotes' */}
              {displayedNotes.map((note) => (
                <li
                  key={note._id}
                  className="note-item"
                  style={{ backgroundColor: note.color }}
                  onClick={() => handleNoteClick(note)}
                >
                  <div className="note-item-music">{note.title}</div>
                  <div className="note-item-snippet">{note.notes}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
};

export default Home;
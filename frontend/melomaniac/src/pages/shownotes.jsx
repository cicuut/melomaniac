import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faCircleXmark,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import "../App.css"; // Reuse your existing styles
import { jwtDecode } from "jwt-decode";

const Shownotes = () => {
  const [foundNote, setFoundNote] = useState(null);
  const [spotifyTrack, setSpotifyTrack] = useState(null);
  const [message, setMessage] = useState("Loading note...");
  const [currentUser, setCurrentUser] = useState(null); // ✨ New state for current user
  const { id } = useParams(); // Gets the ':id' from the URL
  const navigate = useNavigate(); // To go back home

  // Your credentials from .env
  const clientId = import.meta.env.VITE_CLIENT_ID;
  const clientSecret = import.meta.env.VITE_CLIENT_SECRET;

  // 🔹 Effect to decode JWT token on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decodedUser = jwtDecode(token);
        setCurrentUser(decodedUser);
      } catch (error) {
        console.error("Error decoding token:", error);
        setCurrentUser(null);
      }
    }
  }, []);

  const isOwner =
    foundNote && currentUser && foundNote.sender === currentUser.username;

  // 🔹 Fetch Spotify track (copied from Home.jsx)
  const getSpotifyTrack = async (songTitle) => {
    // ... (Paste your entire getSpotifyTrack function here) ...
    // This is the same function you had in Home.jsx
    try {
      const authRes = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: "Basic " + btoa(clientId + ":" + clientSecret),
        },
        body: "grant_type=client_credentials",
      });
      if (!authRes.ok) {
        console.error("Failed to get Spotify token");
        setMessage("Could not connect to Spotify.");
        return;
      }
      const authData = await authRes.json();
      const accessToken = authData.access_token;

      const searchRes = await fetch(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent(
          songTitle
        )}&type=track&limit=1`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      if (!searchRes.ok) {
        console.error("Failed to search Spotify track");
        setMessage("Could not find the track on Spotify.");
        return;
      }
      const searchData = await searchRes.json();

      if (searchData.tracks && searchData.tracks.items.length > 0) {
        setSpotifyTrack(searchData.tracks.items[0]);
      } else {
        setMessage(`Note found, but couldn't find "${songTitle}" on Spotify.`);
        setSpotifyTrack(null); // Set to null so UI can show note w/o song
      }
    } catch (err) {
      console.error("Error fetching Spotify data:", err);
      setMessage("An error occurred while connecting to Spotify.");
    }
  };

  // 🔹 Fetch the note when page loads
  useEffect(() => {
    const searchNoteById = async () => {
      try {
        const res = await fetch(`http://localhost:3000/api/notes/${id}`);
        const contentType = res.headers.get("content-type");

        if (!res.ok || !contentType?.includes("application/json")) {
          setMessage("Note not found or server error.");
          return;
        }

        const data = await res.json();
        if (data) {
          setFoundNote(data);
          setMessage("");
          getSpotifyTrack(data.music); // Fetch song after finding note
        } else {
          setMessage("Note not found.");
        }
      } catch (err) {
        console.error("Error searching note:", err);
        setMessage("An error occurred while searching.");
      }
    };

    searchNoteById();
  }, [id]); // Re-run if the ID in the URL changes

  // 🔹 Go back to the homepage
  const goBackHome = () => {
    navigate("/home");
  };

  // Show loading/error message
  if (!foundNote) {
    return (
      <div className="home-container" style={{ paddingTop: "20px" }}>
        <p className="feedback-message">{message}</p>
        <button onClick={goBackHome}>Go Home</button>
      </div>
    );
  }
  const deleteNote = async () => {
    const token = localStorage.getItem("token"); // Get the token

    if (!token) {
      setMessage("Authentication required to delete note.");
      return;
    }
    console.log("ID to delete:", foundNote._id);

    try {
      const res = await fetch(
        `http://localhost:3000/api/notes/${foundNote._id}`,
        {
          method: "DELETE",
          // ✨ 1. Ensure the Authorization header is present
          headers: {
            Authorization: `Bearer ${token}`,
          },
          
        }
        
      );

      if (res.ok) {
        // Status 200/204 (Success)
        navigate("/home"); // Go back home after successful deletion
      } else {
        // Status 4xx or 5xx (Authorization, Not Found, Server Error)
        console.error("Failed to delete note. Status:", res.status);

        let errorText = res.statusText;
        // 2. Try to read a detailed error message from the server response body
        try {
          const errorBody = await res.json();
          errorText = errorBody.message || errorBody.error || res.statusText;
        } catch (e) {
          // Response body might be empty or not JSON (e.g., plain 401/403)
          // Keep the original status text
        }

        setMessage(`Could not delete the note. Server Error: ${errorText}`);
      }
    } catch (err) {
      // 3. Handle true network/fetch errors (server down, connection refused)
      console.error("Network Error deleting note:", err);
      setMessage(
        "A network error occurred while deleting. Is the server running?"
      );
    }
  };

  // Show the note and Spotify card
  return (
    <div className="content-list" >
      {message && <p className="feedback-message">{message}</p>}

      {/* This is the JSX block copied from Home.jsx */}
      <div className="spotify-note-container" >
        <div className="spotify-card" style={{ backgroundColor: foundNote.color }}>
          {spotifyTrack ? (
            <div className="found-song">
              <img
                src={spotifyTrack.album.images[0].url}
                alt={spotifyTrack.album.name}
                className="album-art"
              />
              <div className="found-text">
                <div className="track-info">
                  <h3 className="track-title" style={{ marginBottom: "0px" }}>
                    {spotifyTrack.name}
                  </h3>
                  <p className="track-artist" style={{ marginTop: "0px" }}>
                    {spotifyTrack.artists
                      .map((artist) => artist.name)
                      .join(", ")}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="found-song">
              {/* Fallback if song isn't on Spotify */}
              <h3>{foundNote.music}</h3>
              <p>{foundNote.artist}</p>
            </div>
          )}
          <div className="found-note">
            <h1>{foundNote.title}</h1>
            <p>{foundNote.notes}</p>
          </div>
        </div>
        <div className="found-buttons">
          <FontAwesomeIcon
            onClick={goBackHome}
            icon={faCircleXmark}
            className="found-icon"
          />

          {/* Only show the Edit link if the user is the note owner */}
          {isOwner && (
            <>
              <Link to={`/home/edit/${foundNote._id}`}>
                <FontAwesomeIcon icon={faEdit} className="found-icon" />
              </Link>
              <FontAwesomeIcon
                icon={faTrash}
                className="found-icon"
                onClick={deleteNote}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shownotes;

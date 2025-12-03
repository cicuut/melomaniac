import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleXmark,
  faPaintBrush,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import { Container, InputGroup, FormControl, Button } from "react-bootstrap";
import "../App.css";
import { HexColorPicker } from "react-colorful";
import useOnClickOutside from "../components/useOnClickOutside";

const EditNote = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const textareaRef = useRef(null);
  const pickerRef = useRef(null);

  // State for the note data
  const [note, setNote] = useState({
    music: "",
    artist: "",
    notes: "",
    color: "#ffffff",
    title: "",
  });

  const [accessToken, setAccessToken] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [tracks, setTracks] = useState([]);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [message, setMessage] = useState("Loading note...");
  const [showColorPicker, setShowColorPicker] = useState(false);

  // Close color picker when clicking outside
  useOnClickOutside(pickerRef, () => setShowColorPicker(false));

  const clientId = import.meta.env.VITE_CLIENT_ID;
  const clientSecret = import.meta.env.VITE_CLIENT_SECRET;

  // 🔹 1. Fetch Spotify Token
  useEffect(() => {
    if (!clientId || !clientSecret) {
      setMessage("Error: Spotify Client ID and Client Secret are not set.");
      return;
    }

    const getSpotifyToken = async () => {
      try {
        const authRes = await fetch("https://accounts.spotify.com/api/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: "Basic " + btoa(clientId + ":" + clientSecret),
          },
          body: "grant_type=client_credentials",
        });
        
        if (!authRes.ok) throw new Error("Spotify auth failed");
        const authData = await authRes.json();
        setAccessToken(authData.access_token);
      } catch (err) {
        console.error(err);
        setMessage("Could not connect to Spotify.");
      }
    };
    getSpotifyToken();
  }, [clientId, clientSecret]);

  // 🔹 2. Fetch Initial Note Data and Track
  useEffect(() => {
    if (!id || !accessToken) return;

    const fetchNote = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`http://localhost:3000/api/notes/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          setNote({
            music: data.music || "",
            artist: data.artist || "",
            notes: data.notes || "",
            color: data.color || "#ffffff",
            title: data.title || "",
          });

          // If note has music, fetch the track details from Spotify to display cover art
          if (data.music && data.artist) {
            getInitialSpotifyTrack(data.music, data.artist);
          }
          setMessage("");
        } else {
          setMessage("Failed to load note. Does it exist?");
        }
      } catch (err) {
        console.error("Error fetching note:", err);
        setMessage("An error occurred while fetching the note.");
      }
    };

    const getInitialSpotifyTrack = async (music, artist) => {
      try {
        const query = encodeURIComponent(`track:${music} artist:${artist}`);
        const searchRes = await fetch(
          `https://api.spotify.com/v1/search?q=${query}&type=track&limit=1`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
        if (!searchRes.ok) throw new Error("Spotify search failed");
        const searchData = await searchRes.json();
        if (searchData.tracks && searchData.tracks.items.length > 0) {
          setSelectedTrack(searchData.tracks.items[0]);
        }
      } catch (err) {
        console.error("Error fetching initial track:", err);
      }
    };

    fetchNote();
  }, [id, accessToken]);

  // 🔹 3. Auto-Resize Textarea
  useEffect(() => {
    if (textareaRef.current && note.notes) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [note.notes]);

  // 🔹 4. Spotify Search Function (Defined via useCallback)
  const search = useCallback(async () => {
    if (!searchInput.trim() || !accessToken) return;

    try {
      // FIXED: Added '$' for correct string interpolation
      const query = encodeURIComponent(searchInput);
      const response = await fetch(
        `https://api.spotify.com/v1/search?q=$${query}&type=track`, 
        {
           method: "GET",
           headers: {
             "Content-Type": "application/json",
             Authorization: "Bearer " + accessToken,
           },
        }
      );
      
      const data = await response.json();
      if (data.tracks) {
        setTracks(data.tracks.items);
      }
    } catch (err) {
      console.error("Error searching tracks:", err);
    }
  }, [searchInput, accessToken]);

  // 🔹 5. Debounce Effect (Triggers search after typing stops)
  useEffect(() => {
    // If the input is empty, clear the results and don't search
    if (!searchInput.trim()) {
      setTracks([]);
      return;
    }

    // Set a timer to run the search function after 500ms
    const searchTimer = setTimeout(() => {
      search();
    }, 500); 

    // Cleanup: clears timer if user types again before 500ms
    return () => {
      clearTimeout(searchTimer);
    };
  }, [searchInput, search]);

  const handleTrackSelect = (track) => {
    setSelectedTrack(track);
    setNote((prevNote) => ({
      ...prevNote,
      music: track.name,
      artist: track.artists.map((a) => a.name).join(", "),
    }));
    setTracks([]);
    setSearchInput("");
  };

  const clearSelectedTrack = () => {
    setSelectedTrack(null);
    setNote((prevNote) => ({
      ...prevNote,
      music: "",
      artist: "",
    }));
  };

  
  const clearSong = () => {
    setTracks("");
    setSearchInput("");
  };

  const handleNoteTextChange = (e) => {
    const { name, value } = e.target;
    setNote((prevNote) => ({
      ...prevNote,
      [name]: value,
    }));

    if (textareaRef.current && name === "notes") {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleColorChange = (newColor) => {
    setNote((prevNote) => ({ ...prevNote, color: newColor }));
  };

  const showColor = () => {
    setShowColorPicker((prev) => !prev);
  };

  // 🔹 6. Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!note.notes.trim() || !note.music) {
      setMessage("Please select a song and write a note.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Authentication required to update note.");
      return;
    }

    setMessage("Updating...");

    try {
      const res = await fetch(`http://localhost:3000/api/notes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(note),
      });

      if (res.ok) {
        setMessage("Update successful!");
        setTimeout(() => {
          navigate("/home");
        }, 1000);
      } else {
        const errorBody = await res.json().catch(() => ({ message: res.statusText }));
        setMessage(`Failed to update note: ${errorBody.message}`);
      }
    } catch (err) {
      console.error("Error updating note:", err);
      setMessage("An error occurred while updating.");
    }
  };

  return (
    <form className="notes-form" onSubmit={handleSubmit}>
      <div className="new-container-upper">
        <Container className="songs">
          {!selectedTrack ? (
            <>
              <div className="songs-search-wrapper">
                <div className="songs-form">
                  <InputGroup>
                    <FormControl
                      placeholder="Search for a Track"
                      className="search-song-form"
                      type="input"
                      aria-label="Search for a Track"
                      value={searchInput}
                      onChange={(event) => setSearchInput(event.target.value)}
                    />
                  </InputGroup>
                  <p className="cancel-button" onClick={clearSong}>
                    {note.music ? <u>Clear Song</u> : <u>Cancel</u>}
                  </p>
                </div>

                {tracks.length > 0 && (
                  <div className="songs-result">
                    {tracks.map((track) => (
                      <div
                        key={track.id}
                        onClick={() => handleTrackSelect(track)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          marginBottom: "4px",
                          gap: "10px",
                          cursor: "pointer",
                          width: "100%",
                          textAlign: "left",
                        }}
                      >
                        {track.album.images[0] && (
                          <img
                            src={track.album.images[0].url}
                            alt={track.name}
                            width="40"
                            height="40"
                            style={{ flexShrink: 0, borderRadius: "4px" }}
                          />
                        )}
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: "bold" }}>
                            {track.name}
                          </div>
                          <div style={{ fontSize: "12px" }}>
                            {track.artists.map((a) => a.name).join(", ")}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="selected-song-display">
                <img
                  src={selectedTrack.album.images[0].url}
                  alt={selectedTrack.name}
                  className="selected-song-img"
                />
                <div className="overlayer"></div>

                <div className="selected-song-text">
                  <div className="selected-song-desc">
                    <h1 className="selected-song-title">
                      <strong>{selectedTrack.name}</strong>
                    </h1>
                    <div className="selected-song-artist">
                      {selectedTrack.artists.map((a) => a.name).join(", ")}
                    </div>
                  </div>
                </div>
                <div className="song-buttons">
                  <FontAwesomeIcon
                    icon={faCircleXmark}
                    onClick={clearSelectedTrack}
                    className="cancel-icon"
                    alt="Cancel song"
                  />
                </div>
              </div>
            </>
          )}
        </Container>
        
        <div className="new-button">
          <div className="color-picker" ref={pickerRef}>
            <FontAwesomeIcon
              icon={faPaintBrush}
              onClick={showColor}
              className="color-icon"
              alt="Choose color"
              style={{ cursor: "pointer" }} 
            />
            {showColorPicker && (
              <div className="color-picker-container">
                <HexColorPicker color={note.color} onChange={handleColorChange} />
              </div>
            )}
          </div>
        </div>
        
        {message && <p className="feedback-message">{message}</p>}
        
        <button type="submit" className="new-submit-button">
          Update
        </button>
      </div>

      <div className="new-container-below">
        <div className="write-section" style={{ background: note.color }}>
          <div className="write-section-upper"></div>
          <textarea
            className="title-input"
            name="title"
            id="title"
            value={note.title}
            placeholder="Title"
            onChange={handleNoteTextChange}
          ></textarea>

          <textarea
            placeholder="write your thoughts here.."
            ref={textareaRef}
            className="canva"
            type="text"
            required
            id="area-notes"
            name="notes"
            value={note.notes}
            onChange={handleNoteTextChange}
          />
        </div>
      </div>
    </form>
  );
};

export default EditNote;
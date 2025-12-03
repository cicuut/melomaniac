import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useLayoutEffect,
} from "react";
import { jwtDecode } from "jwt-decode";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// Impor digabungkan menjadi satu baris
import {
 faArrowLeft,
  faCircleXmark,
  faPaintBrush,
} from "@fortawesome/free-solid-svg-icons";
import { Container, InputGroup, FormControl, Button } from "react-bootstrap";
import "../App.css";
import { useNavigate } from "react-router-dom";
import { HexColorPicker } from "react-colorful";
import useOnClickOutside from "../components/useOnClickOutside";

// It's good practice to use environment variables for credentials
const clientId = import.meta.env.VITE_CLIENT_ID;
const clientSecret = import.meta.env.VITE_CLIENT_SECRET;

const New = () => {
  const [user, setUser] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [tracks, setTracks] = useState([]);
  const navigate = useNavigate();
  const pickerRef = useRef(null);

  // State for the single selected track
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [color, setColor] = useState("#ffffff"); // <-- FIX: Default background
  const [showColorPicker, setShowColorPicker] = useState(false); // <-- FIX
  useOnClickOutside(pickerRef, () => setShowColorPicker(false));

  const [form, setForm] = useState({
    title: "",
    music: "",
    notes: "",
    sender: "",
    artist: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    if (e.target.tagName === 'TEXTAREA') {
      e.target.style.height = "auto"; // 1. Reset tinggi
      e.target.style.height = `${e.target.scrollHeight}px`; // 2. Set tinggi baru
    }
  };

  // --- FUNGSI INI DIPERBAIKI ---
  const handleSubmit = async (e, isDraftStatus) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Anda harus login untuk mengirim catatan.");
      return;
    }

  

    try {
      const res = await fetch("http://localhost:3000/api/notes/new", {
        // ... (headers dan method Anda sudah benar) ...
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title,
          music: form.music,
          notes: form.notes,
          artist: form.artist,
          color: color,
          isDraft: isDraftStatus,
        }),
      });

      const data = await res.json();

      if (res.ok) {
          if (isDraftStatus) {
            setMessage("Note saved as draft");
        } else {
            setMessage("Note sent successfully!");
        }
        setTimeout(() => {
          navigate("/home"); // Pindah ke halaman home
        }, 1000);
      } else {
        setMessage(data.message || "Failed to send note.");
      }
    } catch (err) {
      setMessage("An error occurred.");
      console.error(err);
    }
  };

  const handleBack = (e) => {
    e.preventDefault();

    // Check if Title, Notes, or Music has any content
    const hasContent = 
      form.title.trim() !== "" || 
      form.notes.trim() !== "" || 
      selectedTrack !== null;

    if (!hasContent) {
      // 1. If nothing written, just go back home immediately
      navigate("/home");
    } else {
      // 2. If something exists, try to save as draft
      // We reuse your existing submit logic with isDraft = true
      handleSubmit(e, true); 
    }
  }
  const clearSong = () => {
    setTracks("");
    setSearchInput("");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decodedUser = jwtDecode(token);
        setUser(decodedUser);
        setForm((prevForm) => ({ ...prevForm, sender: decodedUser.username }));
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }
  }, []);

  // Effect to get Spotify API access token
  useEffect(() => {
    let authParams = {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body:
        "grant_type=client_credentials&client_id=" +
        clientId +
        "&client_secret=" +
        clientSecret,
    };
    fetch("https://accounts.spotify.com/api/token", authParams) // Corrected URL
      .then((result) => result.json())
      .then((data) => {
        setAccessToken(data.access_token);
      })
      .catch((err) => console.error("Error fetching Spotify token:", err));
  }, []);

  // Function to search for tracks
  const search = useCallback(async () => {
    if (!searchInput.trim() || !accessToken) return;

    let searchParams = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + accessToken,
      },
    };

    try {
      const response = await fetch(
        `https://api.spotify.com/v1/search?q=${searchInput}&type=track`, // Corrected URL
        searchParams
      );
      const data = await response.json();
      setTracks(data.tracks.items);
    } catch (err) {
      console.error("Error searching tracks:", err);
    }
  }, [searchInput, accessToken]);

  useEffect(() => {
    console.log("Form state berubah:", form);
  }, [form]); // <-- Hook ini akan berjalan setiap kali state 'form' diperbarui
  // **NEW**: Handler for when a user clicks a track
  const handleTrackSelect = (track) => {
    setSelectedTrack(track);
    setForm({
      ...form,
      music: track.name, // <-- Simpan HANYA nama lagu di sini
      artist: track.artists.map((a) => a.name).join(", "), // <-- Simpan HANYA nama artis di sini
    });
    // Clear the search results list
    setTracks([]);
  };
  // ... (after your other useEffect hooks)

  // ✨ NEW: useEffect for debounced search
  useEffect(() => {
    // A track was selected, but user is typing again.
    // Clear the selected track to show search results.

    // If the input is empty, clear the results and don't search
    if (!searchInput.trim()) {
      setTracks([]);
      return;
    }

    // Set a timer to run the search function after 500ms
    const searchTimer = setTimeout(() => {
      search();
    }, 500); // 500ms delay

    // This is the cleanup function.
    // It runs before the effect runs again, or when the component unmounts.
    // This clears the timer if the user types again within the 500ms window.
    return () => {
      clearTimeout(searchTimer);
    };
  }, [searchInput, search]); // Dependencies

  const showColor = () => {
    setSearchInput("");
    setShowColorPicker((prev) => !prev);
  };

  return (
    <>
      <form className="notes-form">
        <div className="new-container-upper">
          <FontAwesomeIcon
            icon={faArrowLeft}
              onClick={handleBack}
           />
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
                      <u>Cancel</u>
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
                            <div
                              style={{ fontSize: "13px", fontWeight: "bold" }}
                            >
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
              // Tampilkan lagu yang dipilih jika ADA lagu yang dipilih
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
                      onClick={() => setSelectedTrack(null)}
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
                // --- FIX: This now toggles the picker ---
                onClick={showColor}
                className="color-icon" // You might want to rename this class
                alt="Choose color"
              />
              {showColorPicker && (
                <div className="color-picker-container">
                  <HexColorPicker color={color} onChange={setColor} />
                </div>
              )}
            </div>
          </div>
          <button type="submit" className="new-submit-button" onClick={(e) => handleSubmit(e, false)}>
            Send
          </button>
        </div>
        <div className="new-container-below" >
          <div className="write-section" style={{ backgroundColor: color }}>
            <textarea
              className="title-input"
              name="title"
              id="title"
              value={form.title} 
              placeholder="Title"
               onChange={handleChange}
            ></textarea>

            {/* --- Textarea untuk Catatan --- */}
       
              <textarea
                placeholder="write your thoughts here.."
                className="canva"
                type="text"
                required
                id="area-notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
              />
         

            {message && <p>{message}</p>}
          </div>
        </div>{" "}
        {/* <-- Tag penutup yang benar untuk .new-container-below */}
      </form>
    </>
  );
};

export default New;

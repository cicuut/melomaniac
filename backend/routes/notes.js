import express from "express";
import Notes from "../models/notes.js"; // Pastikan path ini benar
import auth from "../middleware/auth.js"; // Pastikan path ini benar

const router = express.Router();

// Route untuk membuat note baru
router.post("/new", auth, async (req, res) => {
  try {
    const { title, notes, music, artist, color, isDraft } = req.body;
    const senderUsername = req.user.username;

    // ✨ LANGKAH 1: DEFINISIKAN VARIABLE DULU (PENTING: Harus di atas pengecekan)
    const isDraftStatus = isDraft === true;

    // ✨ LANGKAH 2: BARU LAKUKAN PENGECEKAN
    // Jika code ini ditaruh sebelum langkah 1, akan error "isDraftStatus is not defined"
    if (!isDraftStatus && !notes) {
      return res.status(400).json({ message: "Notes tidak boleh kosong untuk dipublikasi." });
    }
  let finalTitle = title;
    if (isDraftStatus && !finalTitle) {
        finalTitle = "Untitled Note";
    }

    // (Opsional) Validasi Draft
    if (isDraftStatus && !title && !music && !notes) {
        return res.status(400).json({ message: "Draft minimal harus memiliki Judul, Lagu, atau Catatan." });
    }

    const newNote = new Notes({
      title: finalTitle, // Gunakan finalTitle
      sender: senderUsername,
      notes: notes,
      music: music,
      artist: artist,
      color: color,
      isDraft: isDraftStatus, 
    });

    const savedNote = await newNote.save();
    res.status(201).json(savedNote);
  } catch (err) {
    console.error("Error creating note:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Route untuk mengupdate note berdasarkan ID
router.put("/:id", auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { music, artist, notes, title, color, isDraft } = req.body;
        const senderUsername = req.user.username; 

        const note = await Notes.findById(id);

        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }
        
        // CHECK OWNERSHIP
        if (note.sender !== senderUsername) {
            return res.status(403).json({ message: "Anda tidak memiliki izin untuk mengedit note ini." });
        }
        
        // ✨ VALIDASI UPDATE:
        // Definisikan isDraftStatus dulu sebelum dipakai di if
        const isDraftStatus = isDraft === true;
        
        if (!isDraftStatus && !notes) {
             return res.status(400).json({ message: "Notes tidak boleh kosong untuk dipublikasi." });
        }
  let finalTitle = title;
        if (isDraftStatus && !finalTitle) {
            finalTitle = "Untitled Note";
        }
        const updatedNote = await Notes.findByIdAndUpdate(
            id,
            { music, artist, notes,  title: finalTitle, color, isDraft: isDraftStatus }, 
            { new: true, runValidators: true }
        );
        
        res.json(updatedNote);

    } catch (err) {
        console.error("Error updating note:", err);
        res.status(500).json({ message: "Server error while updating note" });
    }
});

// Route untuk mendapatkan SEMUA notes milik user tertentu
router.get("/user/:username", async (req, res) => {
  try {
    const { username } = req.params;
    const notes = await Notes.find({ sender: username }).sort({ _id: -1 });
    res.json(notes); 
  } catch (err) {
    console.error("Error fetching user notes:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Route untuk mendapatkan SATU note berdasarkan ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Notes.findById(id);

    if (!note) {
        return res.status(404).json({ message: "Note not found" });
    }
    res.json(note);
  } catch (err) {
    if (err.kind === 'ObjectId') {
        return res.status(400).json({ message: "Invalid note ID format" });
    }
    console.error("Error fetching note:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const noteId = req.params.id;
        const senderUsername = req.user.username; 
        const note = await Notes.findById(noteId);
        
        if (!note) {
            return res.status(404).json({ message: 'Note not found.' }); 
        }

        if (note.sender !== senderUsername) {
            return res.status(403).json({ message: 'Anda tidak memiliki izin untuk menghapus note ini.' });
        }

        await Notes.deleteOne({ _id: noteId });
        res.status(200).json({ message: 'Note deleted successfully.' });

    } catch (err) {
        console.error('Delete error:', err);
        if (err.kind === 'ObjectId') {
             return res.status(400).json({ message: "Invalid note ID format" });
        }
        res.status(500).json({ message: 'Internal server error during deletion.' });
    }
});

export default router;
import mongoose from "mongoose";

const notesSchema = new mongoose.Schema({
  title: { type: String },
  sender: { type: String },
  notes: { type: String },
  music: { type: String },
  artist: { type: String },
  color: { type: String },
  isDraft: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});
const Notes = mongoose.model("Notes", notesSchema);

export default Notes;

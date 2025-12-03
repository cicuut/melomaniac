// server.js (Corrected)

import 'dotenv/config'; // The ES Module way to load dotenv
import express from "express";
import cors from "cors";
import mongoose from 'mongoose';
import userRoutes from './routes/user.js'; // Assuming your routes file is in './routes/user.js'
import noteRoutes from './routes/notes.js';

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Mongoose connect options are no longer needed in recent versions
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

app.use('/api/user', userRoutes);
app.use('/api/notes', noteRoutes);


app.get("/", (req, res) => {
  res.send("Hello from the backend!");
});



app.listen(port, () => {
  console.log(`Backend listening at http://localhost:${port}`);
});
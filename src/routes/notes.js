//routes/notes.js-->backend

import { Router } from "express";
import { Note } from "../models/Note.js";
import { auth } from "../middleware/auth.js";

const router = Router();
router.use(auth);

// Create
router.post("/", async (req, res) => {
  const note = await Note.create({ ...req.body, userId: req.user.id });
  res.json(note);
});

// List (only this user's notes)
router.get("/", async (req, res) => {
  const notes = await Note.find({ userId: req.user.id }).sort({
    pinned: -1,
    updatedAt: -1,
  });
  res.json(notes);
});

// Update (ensure user)
router.put("/:id", async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    req.body,
    { new: true }
  );
  if (!note) return res.status(404).json({ error: "Not found" });
  res.json(note);
});

// Delete
router.delete("/:id", async (req, res) => {
  const r = await Note.deleteOne({ _id: req.params.id, userId: req.user.id });
  if (!r.deletedCount) return res.status(404).json({ error: "Not found" });
  res.json({ ok: true });
});

export default router;

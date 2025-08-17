//Note.js-->backend

import mongoose from "mongoose";

const NoteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
      required: true,
    },
    title: { type: String, default: "" },
    content: { type: String, default: "" },
    tags: { type: [String], default: [] },
    color: { type: String, default: "#fff" },
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Note = mongoose.model("Note", NoteSchema);

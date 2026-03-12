const Note = require("../models/Note");
const { isDemoMode } = require("../config/runtime");
const {
  createNote: createNoteInDemoStore,
  deleteNote: deleteNoteFromDemoStore,
  listNotes,
  updateNote: updateNoteInDemoStore,
} = require("../config/demoStore");

// Get notes for a specific doctor (or all notes if clinical workspace)
exports.getNotes = async (req, res) => {
  try {
    // If we want to filter by doctorId (from authMiddleware)
    // const query = { doctorId: req.user.id };
    const notes = isDemoMode()
      ? listNotes()
      : await Note.find().sort({ pinned: -1, createdAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a note
exports.createNote = async (req, res) => {
  try {
    const notePayload = {
      ...req.body,
      // doctorId: req.user.id // Assuming doctor is logged in
    };
    const savedNote = isDemoMode()
      ? createNoteInDemoStore(notePayload)
      : await new Note(notePayload).save();
    res.status(201).json(savedNote);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update a note
exports.updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedNote = isDemoMode()
      ? updateNoteInDemoStore(id, req.body)
      : await Note.findByIdAndUpdate(id, req.body, { new: true });
    if (!updatedNote) return res.status(404).json({ message: "Note not found" });
    res.json(updatedNote);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a note
exports.deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedNote = isDemoMode()
      ? deleteNoteFromDemoStore(id)
      : await Note.findByIdAndDelete(id);
    if (!deletedNote) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

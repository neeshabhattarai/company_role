const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  tenantId: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }
}, { timestamps: true });

const Note = mongoose.model("Note", noteSchema);
module.exports = Note;

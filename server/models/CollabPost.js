const mongoose = require("mongoose");

const collabRequestSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    projectTitle: { type: String, required: true, trim: true },
    projectType: {
      type: String,
      enum: [
        "Music Collaboration",
        "Design Request",
        "Visual Collaboration",
        "Producer Search",
        "Vocalist Search",
        "Editor Search",
        "Photography",
        "Videography",
        "Mixing & Mastering",
        "Other",
      ],
      default: "Other",
    },
    description: { type: String, required: true, trim: true },
    budget: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Declined"],
      default: "Pending",
    },
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      default: null,
    },
  },
  { timestamps: true }
);

const collabPostSchema = new mongoose.Schema(
  {
    creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: [
        "Music Collaboration",
        "Design Request",
        "Visual Collaboration",
        "Producer Search",
        "Vocalist Search",
        "Editor Search",
        "Other",
      ],
      default: "Other",
    },
    description: { type: String, required: true, trim: true },
    skillsNeeded: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["Open", "Closed"],
      default: "Open",
    },
  },
  { timestamps: true }
);

const CollabPost =
  mongoose.models.CollabPost ||
  mongoose.model("CollabPost", collabPostSchema);

const CollabRequest =
  mongoose.models.CollabRequest ||
  mongoose.model("CollabRequest", collabRequestSchema);

module.exports = {
  CollabPost,
  CollabRequest,
};
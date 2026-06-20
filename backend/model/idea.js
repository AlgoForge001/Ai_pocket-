const mongoose = require("mongoose");

const ideaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: "",
    },

    category: {
      type: String,
      required: true,
      enum: ["Idea", "Note", "Reminder", "Other"],
    },

    audioPath: {
      type: String,
      default: "",
    },

    transcript: {
      type: String,
      default: "",
    },

    summary: {
      type: String,
      default: "",
    },

    analysis: {
      businessPotential: {
        type: String,
        default: "",
      },

      targetAudience: {
        type: String,
        default: "",
      },

      features: {
        type: [String],
        default: [],
      },

      improvements: {
        type: [String],
        default: [],
      },

      prd: {
        type: String,
        default: "",
      },

      trd: {
        type: String,
        default: "",
      },

      score: {
        type: Number,
        default: 0,
      },
    },

    duration: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["uploaded", "transcribing", "analyzing", "completed", "failed"],
      default: "uploaded",
    },

    isFavorite: {
      type: Boolean,
      default: false,
    },

    reminderStatus: {
      type: String,
      enum: ["upcoming", "completed"],
      default: "upcoming",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Idea", ideaSchema);
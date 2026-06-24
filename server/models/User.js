const mongoose = require("mongoose");

const uploadItemSchema = new mongoose.Schema(
  {
    title: String,
    url: String,
    publicId: String,
    resourceType: String,
  },
  { timestamps: true }
);

const worldSectionSchema = new mongoose.Schema({
  type: {
    type: String,
    default: "custom",
  },

  title: {
    type: String,
    default: "",
  },

  content: {
    type: String,
    default: "",
  },

  mediaUrl: {
    type: String,
    default: "",
  },

  enabled: {
    type: Boolean,
    default: true,
  },
});

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "like",
        "comment",
        "collab",
        "message",
        "marketplace",
        "system",
      ],
      default: "system",
    },

    fromUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      default: null,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    artistName: {
      type: String,
      required: true,
    },

    username: {
      type: String,
      required: true,
      unique: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    bio: {
      type: String,
      default: "",
    },

    tagline: {
      type: String,
      default: "",
    },

    heroTitle: {
      type: String,
      default: "",
    },

    profileImage: {
      type: String,
      default: "",
    },

    bannerImage: {
      type: String,
      default: "",
    },

    backgroundVideo: {
      type: String,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    socialLinks: {
      instagram: {
        type: String,
        default: "",
      },

      youtube: {
        type: String,
        default: "",
      },

      website: {
        type: String,
        default: "",
      },
    },

    uploads: {
      music: {
        type: [uploadItemSchema],
        default: [],
      },

      videos: {
        type: [uploadItemSchema],
        default: [],
      },

      images: {
        type: [uploadItemSchema],
        default: [],
      },
    },

    notifications: {
      type: [notificationSchema],
      default: [],
    },

    theme: {
      primary: {
        type: String,
        default: "#971b20",
      },

      accent: {
        type: String,
        default: "#f5f1e8",
      },

      background: {
        type: String,
        default: "#050505",
      },

      card: {
        type: String,
        default: "#111111",
      },

      mood: {
        type: String,
        default: "Vampire Royalty",
      },

      font: {
        type: String,
        default: "cinematic",
      },
    },

    world: {
      layout: {
        type: String,
        enum: ["cinematic", "minimal", "gallery", "experimental"],
        default: "cinematic",
      },

      introText: {
        type: String,
        default: "",
      },

      featuredQuote: {
        type: String,
        default: "",
      },

      sections: {
        type: [worldSectionSchema],
        default: [],
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
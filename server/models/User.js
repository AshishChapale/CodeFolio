const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },
    bio: {
    type: String,
    default: ""
},

profileImage: {
    type: String,
    default: ""
},

resumeUrl: {
    type: String,
    default: ""
},
  skills: [
    {
        category: {
            type: String,
            required: true
        },
        items: {
            type: [String],
            default: []
        }
    }
],
socialLinks: {
    github: {
        type: String,
        default: ""
    },
    linkedin: {
        type: String,
        default: ""
    },
    website: {
        type: String,
        default: ""
    }
},
education: [
    {
        degree: {
            type: String,
            required: true
        },
        institution: {
            type: String,
            required: true
        },
        startYear: {
            type: Number,
            required: true
        },
        endYear: {
            type: Number,
            required: true
        }
    }
],
projects: [
    {
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        techStack: {
            type: [String],
            default: []
        },
        repoLink: {
            type: String,
            default: ""
        },
        liveLink: {
            type: String,
            default: ""
        },
        screenshot: {
            type: String,
            default: ""
        }
    }
],
templateId: {
    type: String,
    enum: ["minimalist", "cyberpunk", "corporate"],
    default: "minimalist"
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
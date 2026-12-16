const mongoose = require('mongoose');

const contentPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['SERMON', 'BLOG', 'ANNOUNCEMENT', 'NEWSLETTER', 'CURRICULUM'],
      required: true,
    },
    body: { type: String, required: true },
    mediaUrl: { type: String }, // Audio/Video link for sermons or PDF link for newsletters
    speakerOrAuthor: { type: String },
    departmentCode: {
      type: String,
      required: true,
      lowercase: true, // "church" or "preschool"
    },
    isPublished: { type: Boolean, default: false },
    membersOnly: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContentPost', contentPostSchema);
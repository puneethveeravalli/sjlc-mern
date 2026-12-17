const mongoose = require('mongoose');

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sectionGroup: {
      type: String,
      enum: ['HOME', 'PLAN_YOUR_VISIT', 'SERMONS_BLOGS', 'CONNECTIONS', 'ENGLISH_CLASSES', 'SCHOOL_ECEC', 'OTHER'],
      default: 'OTHER',
    },
    departmentCode: {
      type: String,
      required: true,
      lowercase: true, // 'church', 'preschool', or 'general'
      default: 'church',
    },
    content: { type: String, required: true }, // HTML or Markdown/plain text
    mediaUrl: { type: String }, // Optional banner image / video / PDF link
    isPublished: { type: Boolean, default: true },
    membersOnly: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Page', pageSchema);
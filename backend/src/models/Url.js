const mongoose = require('mongoose');

const visitSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  ip: { type: String, default: 'unknown' },
  userAgent: { type: String, default: '' },
  browser: { type: String, default: 'Unknown' },
  os: { type: String, default: 'Unknown' },
  device: { type: String, default: 'Unknown' },
  referer: { type: String, default: '' },
});

const urlSchema = new mongoose.Schema(
  {
    originalUrl: {
      type: String,
      required: [true, 'Original URL is required'],
      trim: true,
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: [3, 'Short code must be at least 3 characters'],
      maxlength: [20, 'Short code cannot exceed 20 characters'],
    },
    customAlias: {
      type: String,
      default: null,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    clicks: {
      type: Number,
      default: 0,
    },
    lastVisited: {
      type: Date,
      default: null,
    },
    visits: {
      type: [visitSchema],
      default: [],
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    title: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast lookups
urlSchema.index({ shortCode: 1 });
urlSchema.index({ user: 1, createdAt: -1 });

// Virtual for checking expiry
urlSchema.virtual('isExpired').get(function () {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Method to record a visit
urlSchema.methods.recordVisit = async function (visitData) {
  this.clicks += 1;
  this.lastVisited = new Date();
  // Keep only last 100 visits for performance
  if (this.visits.length >= 100) {
    this.visits.shift();
  }
  this.visits.push(visitData);
  return this.save();
};

module.exports = mongoose.model('Url', urlSchema);

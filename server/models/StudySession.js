const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [60, 'Subject must be 60 characters or fewer'],
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
      maxlength: [120, 'Topic must be 120 characters or fewer'],
    },
    // Calendar date, stored at 00:00 UTC so the same date is returned in every time zone.
    studyDate: {
      type: Date,
      required: [true, 'Study date is required'],
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be greater than 0'],
      max: [1440, 'Duration cannot exceed 1440 minutes'],
      validate: { validator: Number.isInteger, message: 'Duration must be a whole number of minutes' },
    },
    // "HH:MM" (24-hour). The session starts, and the reminder fires, at this time on studyDate.
    reminderTime: {
      type: String,
      required: [true, 'Reminder time is required'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Reminder time must be in HH:MM format'],
    },
    status: {
      type: String,
      enum: { values: ['Pending', 'Completed'], message: 'Status must be Pending or Completed' },
      default: 'Pending',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes must be 500 characters or fewer'],
      default: '',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Fast "my sessions in date order" and "my sessions by status" lookups.
studySessionSchema.index({ user: 1, studyDate: 1, reminderTime: 1 });
studySessionSchema.index({ user: 1, status: 1 });

studySessionSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('StudySession', studySessionSchema);

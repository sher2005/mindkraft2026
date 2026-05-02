const mongoose = require('mongoose');

// Counter schema to auto-generate sequential registration IDs
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 1000 }
});
const Counter = mongoose.model('Counter', counterSchema);

const registrationSchema = new mongoose.Schema({
  registrationId: {
    type: String,
    unique: true
  },
  fullName: {
    type: String,
    required: [true, 'Full Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
  },
  phone: {
    type: String,
    required: [true, 'Phone Number is required'],
    trim: true
  },
  institution: {
    type: String,
    required: [true, 'Institution Name is required'],
    trim: true
  },
  department: {
    type: String,
    required: [true, 'Department/Class is required'],
    trim: true
  },
  year: {
    type: String,
    required: [true, 'Year of Study is required'],
    enum: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG / Other']
  },
  eventCategory: {
    type: String,
    required: [true, 'Event Category is required'],
    enum: [
      'Hackathon',
      'AI Challenge',
      'Cybersecurity Workshop',
      'Design Thinking',
      'Tech Quiz',
      'Project Expo',
      'Coding Contest',
      'Web Design Challenge'
    ]
  },
  teamName: {
    type: String,
    trim: true
  },
  participants: {
    type: Number,
    required: [true, 'Number of Participants is required'],
    min: [1, 'At least 1 participant is required'],
    max: [10, 'Maximum 10 participants allowed']
  },
  message: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

registrationSchema.index({ email: 1, eventCategory: 1 }, { unique: true });

// Auto-generate unique registrationId before saving (MK26-1001, MK26-1002, ...)
registrationSchema.pre('save', async function (next) {
  if (this.registrationId) return next(); // skip if already set
  try {
    const counter = await Counter.findByIdAndUpdate(
      { _id: 'registrationId' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    this.registrationId = `MK26-${counter.seq}`;
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model('Registration', registrationSchema);

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const Registration = require('./models/Registration');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log('MongoDB error:', err));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'MindKraft API running'
  });
});

app.post('/api/register', async (req, res) => {
  try {
    const { email, eventCategory } = req.body;

    const existing = await Registration.findOne({ email, eventCategory });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `You have already registered for "${eventCategory}" with this email address.`
      });
    }

    const newRegistration = new Registration(req.body);
    const saved = await newRegistration.save();

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      registrationId: saved.registrationId,
      data: saved
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((value) => value.message);
      return res.status(400).json({
        success: false,
        message: 'Please fix the following errors:',
        errors: messages
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already registered for this event with this email address.'
      });
    }

    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error. Please try again later.'
    });
  }
});

app.get('/api/registrations', async (req, res) => {
  try {
    const registrations = await Registration.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error while fetching registrations.'
    });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const totalRegistrations = await Registration.countDocuments();

    const byEvent = await Registration.aggregate([
      { $group: { _id: '$eventCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalRegistrations,
        totalEvents: 8,
        registrationsByEvent: byEvent
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error while fetching stats.'
    });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;

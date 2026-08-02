require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const promptRoutes = require('./routes/promptRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_prompt_library';

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'AI Prompt Library API is running.' });
});

app.use('/api/prompts', promptRoutes);

const connectDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected successfully.');
  } catch (error) {
    console.warn('MongoDB connection failed. Continuing in local-memory mode:', error.message);
  }
};

connectDatabase();

app.use((error, req, res, next) => {
  if (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
  next();
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

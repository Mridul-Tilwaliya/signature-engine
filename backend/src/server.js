require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const pdfRoutes = require('./routes/pdfRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
// Serve the sample PDF as well
app.use('/sample.pdf', express.static(path.join(__dirname, '../sample.pdf')));

// Routes
app.use('/api', pdfRoutes);

// MongoDB Connection
// For local dev, we'll use a local instance or a temp one. 
// If MONGODB_URI is not provided, we should probably warn or fail.
// I'll default to a local connection string.
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/signature-engine';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

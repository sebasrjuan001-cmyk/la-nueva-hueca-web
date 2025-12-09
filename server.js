require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Initialize App
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Files
// Serve the existing website from 'public' folder
app.use(express.static(path.join(__dirname, 'public')));
// Serve uploaded images (Make sure this path matches your fs structure)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Serve Admin Panel
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// Database Connection
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

// Routes (Imported later)
app.use('/api/auth', require('./backend/routes/authRoutes'));
app.use('/api/products', require('./backend/routes/productRoutes'));
app.use('/api/content', require('./backend/routes/contentRoutes'));
app.use('/api/upload', require('./backend/routes/uploadRoutes'));

// Fallback for Admin SPA (if we used a framework, but here it's simple HTML)
// app.get('/admin/*', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'index.html')));

// Start Server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});

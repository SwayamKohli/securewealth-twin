import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import transRoutes from './src/routes/transRoutes.js';
import phishingRoutes from './src/routes/phishingRoutes.js';
import wealthRoutes from './src/routes/wealthRoutes.js';

import supabase from './src/config/supabase.js'; 
import connectDB from './src/config/database.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'SecureWealth Twin Backend is running',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/security', transRoutes);  // for transaction checking + safety nudges
app.use('/api/check', phishingRoutes); // for phishing msg detection
app.use('/api/wealth', wealthRoutes);  // for wealth recommendations

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 SecureWealth Twin Backend running on http://localhost:${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
});

///////////TEST FUNCTIONS///////////
// Example function to test Supabase connection
// app.get('/api/test-db', async (req, res) => {
//   try {
//     const { data, error } = await supabase
//       .from('users')
//       .select('*');

//     if (error) throw error;

//     res.json({
//       success: true,
//       data: data
//     });

//   } catch (err) {
//     res.status(500).json({
//       success: false,
//       error: err.message
//     });
//   }
// });

// app.post('/api/test-insert', async (req, res) => {
//   try {
//     const { name, email } = req.body;

//     const { data, error } = await supabase
//       .from('users')
//       .insert([{ name, email }]);

//     if (error) throw error;

//     res.json({
//       success: true,
//       data
//     });

//   } catch (err) {
//     res.status(500).json({
//       success: false,
//       error: err.message
//     });
//   }
// });

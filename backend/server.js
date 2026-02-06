import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Import routes
import authRoutes from './routes/auth.js';
import transactionRoutes from './routes/transactions.js';
import accountRoutes from './routes/accounts.js';
import statsRoutes from './routes/stats.js';
import categoryRoutes from './routes/categories.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
// MongoDB Connection
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`✅ Connected to MongoDB Atlas: ${conn.connection.host}`);
    } catch (error) {
        console.error('❌ MongoDB Atlas connection error:', error.message);

        // Fallback to local MongoDB if Atlas fails
        console.log('⚠️ Attempting to connect to local MongoDB fallback...');
        try {
            const localURI = 'mongodb://localhost:27017/money-manager';
            const conn = await mongoose.connect(localURI);
            console.log(`✅ Connected to Local MongoDB: ${conn.connection.host}`);
            console.log('📝 Please whitelist your IP in MongoDB Atlas to use the cloud database.');
        } catch (localError) {
            console.error('❌ Local MongoDB connection error:', localError.message);
            process.exit(1);
        }
    }
};

connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/categories', categoryRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Money Manager API is running' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});

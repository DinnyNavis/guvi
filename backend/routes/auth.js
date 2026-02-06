import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Account from '../models/Account.js';
import Category from '../models/Category.js';

const router = express.Router();

// Default categories to create for new users
const defaultCategories = [
    { name: 'Salary', type: 'income', icon: 'briefcase', color: '#22c55e' },
    { name: 'Freelance', type: 'income', icon: 'laptop', color: '#06b6d4' },
    { name: 'Investment', type: 'income', icon: 'trending-up', color: '#8b5cf6' },
    { name: 'Gift', type: 'both', icon: 'gift', color: '#ec4899' },
    { name: 'Other Income', type: 'income', icon: 'plus-circle', color: '#64748b' },
    { name: 'Food', type: 'expense', icon: 'utensils', color: '#f97316' },
    { name: 'Fuel', type: 'expense', icon: 'fuel', color: '#ef4444' },
    { name: 'Transport', type: 'expense', icon: 'car', color: '#3b82f6' },
    { name: 'Shopping', type: 'expense', icon: 'shopping-bag', color: '#a855f7' },
    { name: 'Entertainment', type: 'expense', icon: 'film', color: '#f43f5e' },
    { name: 'Movie', type: 'expense', icon: 'video', color: '#6366f1' },
    { name: 'Medical', type: 'expense', icon: 'heart', color: '#14b8a6' },
    { name: 'Bills', type: 'expense', icon: 'file-text', color: '#eab308' },
    { name: 'Loan', type: 'expense', icon: 'credit-card', color: '#dc2626' },
    { name: 'Education', type: 'expense', icon: 'book', color: '#0ea5e9' },
    { name: 'Other Expense', type: 'expense', icon: 'minus-circle', color: '#64748b' }
];

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        // Create user
        const user = new User({ name, email, password });
        await user.save();

        // Create default account for user
        await Account.create({
            user: user._id,
            name: 'Cash',
            type: 'cash',
            balance: 0,
            icon: 'wallet',
            color: '#22c55e'
        });

        // Create default categories for user
        const categories = defaultCategories.map(cat => ({
            ...cat,
            user: user._id,
            isDefault: true
        }));
        await Category.insertMany(categories);

        // Generate token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Registration failed', error: error.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Generate token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Login failed', error: error.message });
    }
});

// Get current user
router.get('/me', async (req, res) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ user });
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
});

export default router;

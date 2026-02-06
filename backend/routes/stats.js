import express from 'express';
import Transaction from '../models/Transaction.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get dashboard stats
router.get('/dashboard', auth, async (req, res) => {
    try {
        const { period = 'month' } = req.query;

        const now = new Date();
        let startDate;

        switch (period) {
            case 'week':
                startDate = new Date(now.setDate(now.getDate() - 7));
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        }

        const transactions = await Transaction.find({
            user: req.userId,
            date: { $gte: startDate }
        });

        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const expense = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const balance = income - expense;

        // Category breakdown
        const categoryBreakdown = {};
        transactions.forEach(t => {
            if (!categoryBreakdown[t.category]) {
                categoryBreakdown[t.category] = { income: 0, expense: 0 };
            }
            categoryBreakdown[t.category][t.type] += t.amount;
        });

        // Division breakdown
        const divisionBreakdown = {
            personal: { income: 0, expense: 0 },
            office: { income: 0, expense: 0 }
        };
        transactions.forEach(t => {
            divisionBreakdown[t.division][t.type] += t.amount;
        });

        // Recent transactions
        const recentTransactions = await Transaction.find({ user: req.userId })
            .sort('-date')
            .limit(10)
            .populate('account', 'name');

        res.json({
            period,
            income,
            expense,
            balance,
            categoryBreakdown,
            divisionBreakdown,
            recentTransactions,
            transactionCount: transactions.length
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch dashboard stats', error: error.message });
    }
});

// Get category summary
router.get('/summary', auth, async (req, res) => {
    try {
        const { startDate, endDate, type } = req.query;

        const query = { user: req.userId };

        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        if (type) query.type = type;

        const transactions = await Transaction.find(query);

        // Group by category
        const categorySummary = {};
        transactions.forEach(t => {
            if (!categorySummary[t.category]) {
                categorySummary[t.category] = {
                    category: t.category,
                    total: 0,
                    count: 0,
                    type: t.type
                };
            }
            categorySummary[t.category].total += t.amount;
            categorySummary[t.category].count += 1;
        });

        const summary = Object.values(categorySummary).sort((a, b) => b.total - a.total);

        const totalAmount = summary.reduce((sum, s) => sum + s.total, 0);

        res.json({
            summary,
            totalAmount,
            totalTransactions: transactions.length
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch summary', error: error.message });
    }
});

// Get trend data for charts
router.get('/trend', auth, async (req, res) => {
    try {
        const { period = 'month', months = 6 } = req.query;

        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

        const transactions = await Transaction.find({
            user: req.userId,
            date: { $gte: startDate }
        }).sort('date');

        // Group by month
        const trendData = {};
        for (let i = 0; i < months; i++) {
            const monthDate = new Date(now.getFullYear(), now.getMonth() - months + 1 + i, 1);
            const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
            trendData[monthKey] = {
                month: monthKey,
                income: 0,
                expense: 0
            };
        }

        transactions.forEach(t => {
            const monthKey = `${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, '0')}`;
            if (trendData[monthKey]) {
                trendData[monthKey][t.type] += t.amount;
            }
        });

        const trend = Object.values(trendData);

        res.json({ trend });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch trend data', error: error.message });
    }
});

export default router;

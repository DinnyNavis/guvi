import express from 'express';
import Transaction from '../models/Transaction.js';
import Account from '../models/Account.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get all transactions with filters
router.get('/', auth, async (req, res) => {
    try {
        const {
            type,
            category,
            division,
            startDate,
            endDate,
            account,
            limit = 50,
            skip = 0,
            sort = '-date'
        } = req.query;

        const query = { user: req.userId };

        if (type) query.type = type;
        if (category) query.category = category;
        if (division) query.division = division;
        if (account) query.account = account;

        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const transactions = await Transaction.find(query)
            .sort(sort)
            .skip(parseInt(skip))
            .limit(parseInt(limit))
            .populate('account', 'name type');

        const total = await Transaction.countDocuments(query);

        res.json({ transactions, total });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch transactions', error: error.message });
    }
});

// Get single transaction
router.get('/:id', auth, async (req, res) => {
    try {
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            user: req.userId
        }).populate('account', 'name type');

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        res.json({ transaction });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch transaction', error: error.message });
    }
});

// Create transaction
router.post('/', auth, async (req, res) => {
    try {
        const { type, amount, description, category, division, account, date } = req.body;

        const transaction = new Transaction({
            user: req.userId,
            type,
            amount,
            description,
            category,
            division: division || 'personal',
            account,
            date: date || new Date()
        });

        await transaction.save();

        // Update account balance
        if (account) {
            const acc = await Account.findById(account);
            if (acc) {
                if (type === 'income') {
                    acc.balance += amount;
                } else {
                    acc.balance -= amount;
                }
                await acc.save();
            }
        }

        res.status(201).json({
            message: 'Transaction created successfully',
            transaction
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to create transaction', error: error.message });
    }
});

// Update transaction
router.put('/:id', auth, async (req, res) => {
    try {
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        // Check 12-hour edit restriction
        if (!transaction.canEdit) {
            return res.status(403).json({
                message: 'Transaction cannot be edited after 12 hours'
            });
        }

        const { type, amount, description, category, division, account, date } = req.body;

        // Revert old account balance
        if (transaction.account) {
            const oldAcc = await Account.findById(transaction.account);
            if (oldAcc) {
                if (transaction.type === 'income') {
                    oldAcc.balance -= transaction.amount;
                } else {
                    oldAcc.balance += transaction.amount;
                }
                await oldAcc.save();
            }
        }

        // Update transaction
        transaction.type = type || transaction.type;
        transaction.amount = amount || transaction.amount;
        transaction.description = description || transaction.description;
        transaction.category = category || transaction.category;
        transaction.division = division || transaction.division;
        transaction.account = account || transaction.account;
        transaction.date = date || transaction.date;

        await transaction.save();

        // Update new account balance
        if (transaction.account) {
            const newAcc = await Account.findById(transaction.account);
            if (newAcc) {
                if (transaction.type === 'income') {
                    newAcc.balance += transaction.amount;
                } else {
                    newAcc.balance -= transaction.amount;
                }
                await newAcc.save();
            }
        }

        res.json({
            message: 'Transaction updated successfully',
            transaction
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update transaction', error: error.message });
    }
});

// Delete transaction
router.delete('/:id', auth, async (req, res) => {
    try {
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        // Revert account balance
        if (transaction.account) {
            const acc = await Account.findById(transaction.account);
            if (acc) {
                if (transaction.type === 'income') {
                    acc.balance -= transaction.amount;
                } else {
                    acc.balance += transaction.amount;
                }
                await acc.save();
            }
        }

        await Transaction.deleteOne({ _id: req.params.id });

        res.json({ message: 'Transaction deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete transaction', error: error.message });
    }
});

export default router;

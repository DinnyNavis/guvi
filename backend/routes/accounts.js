import express from 'express';
import Account from '../models/Account.js';
import Transfer from '../models/Transfer.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get all accounts
router.get('/', auth, async (req, res) => {
    try {
        const accounts = await Account.find({ user: req.userId });
        res.json({ accounts });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch accounts', error: error.message });
    }
});

// Create account
router.post('/', auth, async (req, res) => {
    try {
        const { name, type, balance, icon, color } = req.body;

        const account = new Account({
            user: req.userId,
            name,
            type: type || 'cash',
            balance: balance || 0,
            icon,
            color
        });

        await account.save();

        res.status(201).json({
            message: 'Account created successfully',
            account
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to create account', error: error.message });
    }
});

// Update account
router.put('/:id', auth, async (req, res) => {
    try {
        const { name, type, balance, icon, color } = req.body;

        const account = await Account.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            { name, type, balance, icon, color },
            { new: true }
        );

        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        res.json({
            message: 'Account updated successfully',
            account
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update account', error: error.message });
    }
});

// Delete account
router.delete('/:id', auth, async (req, res) => {
    try {
        const account = await Account.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        res.json({ message: 'Account deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete account', error: error.message });
    }
});

// Transfer between accounts
router.post('/transfer', auth, async (req, res) => {
    try {
        const { fromAccountId, toAccountId, amount, description, date } = req.body;

        if (!fromAccountId || !toAccountId || !amount) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        if (fromAccountId === toAccountId) {
            return res.status(400).json({ message: 'Cannot transfer to the same account' });
        }

        const fromAccount = await Account.findOne({ _id: fromAccountId, user: req.userId });
        const toAccount = await Account.findOne({ _id: toAccountId, user: req.userId });

        if (!fromAccount || !toAccount) {
            return res.status(404).json({ message: 'Account not found' });
        }

        if (fromAccount.balance < amount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        // Create transfer record
        const transfer = new Transfer({
            user: req.userId,
            fromAccount: fromAccountId,
            toAccount: toAccountId,
            amount,
            description,
            date: date || new Date()
        });

        await transfer.save();

        // Update balances
        fromAccount.balance -= amount;
        toAccount.balance += amount;

        await fromAccount.save();
        await toAccount.save();

        res.status(201).json({
            message: 'Transfer successful',
            transfer,
            fromAccount,
            toAccount
        });
    } catch (error) {
        res.status(500).json({ message: 'Transfer failed', error: error.message });
    }
});

// Get transfer history
router.get('/transfers', auth, async (req, res) => {
    try {
        const { startDate, endDate, limit = 50, skip = 0 } = req.query;

        const query = { user: req.userId };

        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const transfers = await Transfer.find(query)
            .sort('-date')
            .skip(parseInt(skip))
            .limit(parseInt(limit))
            .populate('fromAccount', 'name type')
            .populate('toAccount', 'name type');

        const total = await Transfer.countDocuments(query);

        res.json({ transfers, total });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch transfers', error: error.message });
    }
});

export default router;

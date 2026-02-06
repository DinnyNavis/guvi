import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['income', 'expense'],
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    division: {
        type: String,
        enum: ['personal', 'office'],
        default: 'personal'
    },
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account'
    },
    date: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Virtual to check if transaction can be edited (within 12 hours)
transactionSchema.virtual('canEdit').get(function () {
    const now = new Date();
    const createdAt = new Date(this.createdAt);
    const hoursDiff = (now - createdAt) / (1000 * 60 * 60);
    return hoursDiff <= 12;
});

// Ensure virtuals are included in JSON
transactionSchema.set('toJSON', { virtuals: true });
transactionSchema.set('toObject', { virtuals: true });

// Index for efficient queries
transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, type: 1 });
transactionSchema.index({ user: 1, category: 1 });
transactionSchema.index({ user: 1, division: 1 });

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;

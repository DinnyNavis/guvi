import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['cash', 'bank', 'credit', 'wallet', 'other'],
        default: 'cash'
    },
    balance: {
        type: Number,
        default: 0
    },
    icon: {
        type: String,
        default: 'wallet'
    },
    color: {
        type: String,
        default: '#6366f1'
    }
}, {
    timestamps: true
});

// Index for efficient queries
accountSchema.index({ user: 1 });

const Account = mongoose.model('Account', accountSchema);

export default Account;

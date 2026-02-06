import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['income', 'expense', 'both'],
        default: 'both'
    },
    icon: {
        type: String,
        default: 'tag'
    },
    color: {
        type: String,
        default: '#6366f1'
    },
    isDefault: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Index for efficient queries
categorySchema.index({ user: 1 });
categorySchema.index({ isDefault: 1 });

const Category = mongoose.model('Category', categorySchema);

export default Category;

import express from 'express';
import Category from '../models/Category.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get all categories for user
router.get('/', auth, async (req, res) => {
    try {
        const { type } = req.query;

        const query = {
            $or: [
                { user: req.userId },
                { isDefault: true, user: req.userId }
            ]
        };

        if (type && type !== 'both') {
            query.type = { $in: [type, 'both'] };
        }

        const categories = await Category.find(query).sort('name');
        res.json({ categories });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch categories', error: error.message });
    }
});

// Create custom category
router.post('/', auth, async (req, res) => {
    try {
        const { name, type, icon, color } = req.body;

        const category = new Category({
            user: req.userId,
            name,
            type: type || 'both',
            icon,
            color,
            isDefault: false
        });

        await category.save();

        res.status(201).json({
            message: 'Category created successfully',
            category
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to create category', error: error.message });
    }
});

// Update category
router.put('/:id', auth, async (req, res) => {
    try {
        const { name, type, icon, color } = req.body;

        const category = await Category.findOneAndUpdate(
            { _id: req.params.id, user: req.userId, isDefault: false },
            { name, type, icon, color },
            { new: true }
        );

        if (!category) {
            return res.status(404).json({ message: 'Category not found or cannot be edited' });
        }

        res.json({
            message: 'Category updated successfully',
            category
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update category', error: error.message });
    }
});

// Delete category
router.delete('/:id', auth, async (req, res) => {
    try {
        const category = await Category.findOneAndDelete({
            _id: req.params.id,
            user: req.userId,
            isDefault: false
        });

        if (!category) {
            return res.status(404).json({ message: 'Category not found or cannot be deleted' });
        }

        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete category', error: error.message });
    }
});

export default router;

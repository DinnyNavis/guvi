import { useState, useEffect } from 'react';
import {
    FiX,
    FiDollarSign,
    FiCalendar,
    FiTag,
    FiBriefcase,
    FiUser,
    FiFileText
} from 'react-icons/fi';
import { transactionAPI, categoryAPI, accountAPI } from '../services/api';

const AddTransactionModal = ({ isOpen, onClose, onSuccess, editTransaction = null }) => {
    const [activeTab, setActiveTab] = useState('expense');
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [formData, setFormData] = useState({
        amount: '',
        description: '',
        category: '',
        division: 'personal',
        account: '',
        date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        if (isOpen) {
            fetchData();
            if (editTransaction) {
                setActiveTab(editTransaction.type);
                setFormData({
                    amount: editTransaction.amount.toString(),
                    description: editTransaction.description,
                    category: editTransaction.category,
                    division: editTransaction.division,
                    account: editTransaction.account?._id || editTransaction.account || '',
                    date: new Date(editTransaction.date).toISOString().split('T')[0]
                });
            } else {
                resetForm();
            }
        }
    }, [isOpen, editTransaction]);

    const fetchData = async () => {
        try {
            const [catRes, accRes] = await Promise.all([
                categoryAPI.getAll(),
                accountAPI.getAll()
            ]);
            setCategories(catRes.data.categories);
            setAccounts(accRes.data.accounts);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        }
    };

    const resetForm = () => {
        setFormData({
            amount: '',
            description: '',
            category: '',
            division: 'personal',
            account: accounts[0]?._id || '',
            date: new Date().toISOString().split('T')[0]
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const transactionData = {
                ...formData,
                type: activeTab,
                amount: parseFloat(formData.amount)
            };

            if (editTransaction) {
                await transactionAPI.update(editTransaction._id, transactionData);
            } else {
                await transactionAPI.create(transactionData);
            }

            onSuccess?.();
            onClose();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to save transaction');
        } finally {
            setLoading(false);
        }
    };

    const filteredCategories = categories.filter(
        cat => cat.type === activeTab || cat.type === 'both'
    );

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-700">
                    <h2 className="text-xl font-bold">
                        {editTransaction ? 'Edit Transaction' : 'Add Transaction'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="p-4">
                    <div className="tabs">
                        <button
                            className={`tab ${activeTab === 'income' ? 'active' : ''}`}
                            onClick={() => setActiveTab('income')}
                            style={activeTab === 'income' ? { background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)' } : {}}
                        >
                            💰 Income
                        </button>
                        <button
                            className={`tab ${activeTab === 'expense' ? 'active' : ''}`}
                            onClick={() => setActiveTab('expense')}
                            style={activeTab === 'expense' ? { background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' } : {}}
                        >
                            💸 Expense
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 pt-0 space-y-4">
                    {/* Amount */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">Amount</label>
                        <div className="relative">
                            <FiDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                required
                                placeholder="0.00"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                className="input pl-12 text-2xl font-bold"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">Description</label>
                        <div className="relative">
                            <FiFileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                required
                                placeholder="What was this for?"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="input pl-12"
                            />
                        </div>
                    </div>

                    {/* Category */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">Category</label>
                        <div className="relative">
                            <FiTag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                            <select
                                required
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="select pl-12"
                            >
                                <option value="">Select category</option>
                                {filteredCategories.map(cat => (
                                    <option key={cat._id} value={cat.name}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Division */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">Division</label>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, division: 'personal' })}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-all
                  ${formData.division === 'personal'
                                        ? 'bg-purple-500/20 border-purple-500 text-purple-400'
                                        : 'border-slate-600 text-slate-400 hover:border-slate-500'
                                    }`}
                            >
                                <FiUser size={18} />
                                Personal
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, division: 'office' })}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-all
                  ${formData.division === 'office'
                                        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400'
                                        : 'border-slate-600 text-slate-400 hover:border-slate-500'
                                    }`}
                            >
                                <FiBriefcase size={18} />
                                Office
                            </button>
                        </div>
                    </div>

                    {/* Account */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">Account</label>
                        <select
                            value={formData.account}
                            onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                            className="select"
                        >
                            <option value="">Select account</option>
                            {accounts.map(acc => (
                                <option key={acc._id} value={acc._id}>{acc.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Date */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">Date</label>
                        <div className="relative">
                            <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="date"
                                required
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="input pl-12"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-4 rounded-xl font-bold text-white transition-all
              ${activeTab === 'income'
                                ? 'bg-gradient-to-r from-green-500 to-emerald-600'
                                : 'bg-gradient-to-r from-red-500 to-rose-600'
                            } ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02]'}`}
                    >
                        {loading ? 'Saving...' : editTransaction ? 'Update Transaction' : `Add ${activeTab === 'income' ? 'Income' : 'Expense'}`}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddTransactionModal;

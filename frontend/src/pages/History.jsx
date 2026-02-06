import { useState, useEffect } from 'react';
import { FiFilter, FiPlus, FiSearch, FiX } from 'react-icons/fi';
import TransactionList from '../components/TransactionList';
import DateRangeFilter from '../components/DateRangeFilter';
import AddTransactionModal from '../components/AddTransactionModal';
import { transactionAPI, categoryAPI } from '../services/api';

const History = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [showFilters, setShowFilters] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editTransaction, setEditTransaction] = useState(null);
    const [categories, setCategories] = useState([]);
    const [filters, setFilters] = useState({
        type: '',
        category: '',
        division: '',
        startDate: '',
        endDate: '',
        search: ''
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        fetchTransactions();
    }, [page, filters]);

    const fetchCategories = async () => {
        try {
            const res = await categoryAPI.getAll();
            setCategories(res.data.categories);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        }
    };

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: 20,
                ...Object.fromEntries(
                    Object.entries(filters).filter(([_, v]) => v !== '')
                )
            };
            const res = await transactionAPI.getAll(params);
            setTransactions(res.data.transactions);
            setTotal(res.data.total);
        } catch (error) {
            console.error('Failed to fetch transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPage(1);
    };

    const clearFilters = () => {
        setFilters({
            type: '',
            category: '',
            division: '',
            startDate: '',
            endDate: '',
            search: ''
        });
        setPage(1);
    };

    const handleEdit = (transaction) => {
        setEditTransaction(transaction);
        setShowModal(true);
    };

    const handleDelete = async (transaction) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            try {
                await transactionAPI.delete(transaction._id);
                fetchTransactions();
            } catch (error) {
                alert('Failed to delete transaction');
            }
        }
    };

    const handleModalClose = () => {
        setShowModal(false);
        setEditTransaction(null);
    };

    const handleTransactionSuccess = () => {
        fetchTransactions();
        handleModalClose();
    };

    const totalPages = Math.ceil(total / 20);
    const hasActiveFilters = Object.values(filters).some(v => v !== '');

    return (
        <div className="w-full max-w-6xl mx-auto px-6 py-8 page-enter">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="text-center md:text-left">
                    <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Transaction History
                    </h1>
                    <p className="text-slate-400">{total} transactions found</p>
                </div>

                <div className="flex items-center justify-center gap-4">
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`btn ${showFilters ? 'btn-primary' : 'btn-ghost'}`}
                    >
                        <FiFilter size={18} />
                        Filters
                        {hasActiveFilters && (
                            <span className="w-2 h-2 rounded-full bg-green-400"></span>
                        )}
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn btn-primary"
                    >
                        <FiPlus size={18} />
                        Add Transaction
                    </button>
                </div>
            </div>

            {/* Filters Panel */}
            {showFilters && (
                <div className="card p-8 mb-10">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <span className="w-1.5 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></span>
                            <h3 className="text-xl font-semibold text-white">Filters</h3>
                        </div>
                        {hasActiveFilters && (
                            <button
                                onClick={clearFilters}
                                className="text-sm text-slate-400 hover:text-white flex items-center gap-2"
                            >
                                <FiX size={16} />
                                Clear all
                            </button>
                        )}
                    </div>

                    {/* Search */}
                    <div className="mb-6">
                        <div className="relative">
                            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search transactions..."
                                value={filters.search}
                                onChange={(e) => handleFilterChange('search', e.target.value)}
                                className="input pl-12"
                            />
                        </div>
                    </div>

                    {/* Filter Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div>
                            <label className="block text-sm text-slate-400 mb-2">Type</label>
                            <select
                                value={filters.type}
                                onChange={(e) => handleFilterChange('type', e.target.value)}
                                className="select"
                            >
                                <option value="">All Types</option>
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm text-slate-400 mb-2">Category</label>
                            <select
                                value={filters.category}
                                onChange={(e) => handleFilterChange('category', e.target.value)}
                                className="select"
                            >
                                <option value="">All Categories</option>
                                {categories.map(cat => (
                                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm text-slate-400 mb-2">Division</label>
                            <select
                                value={filters.division}
                                onChange={(e) => handleFilterChange('division', e.target.value)}
                                className="select"
                            >
                                <option value="">All Divisions</option>
                                <option value="personal">Personal</option>
                                <option value="office">Office</option>
                            </select>
                        </div>
                    </div>

                    {/* Date Range */}
                    <div className="pt-6 border-t border-slate-700">
                        <label className="block text-sm text-slate-400 mb-4">Date Range</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs text-slate-500 mb-2">Start Date</label>
                                <input
                                    type="date"
                                    value={filters.startDate}
                                    onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                    className="input"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-500 mb-2">End Date</label>
                                <input
                                    type="date"
                                    value={filters.endDate}
                                    onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                    className="input"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Active Filter Badges */}
            {hasActiveFilters && (
                <div className="flex flex-wrap gap-3 mb-8">
                    {filters.type && (
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-sm">
                            Type: {filters.type}
                            <button onClick={() => handleFilterChange('type', '')} className="hover:text-red-400">
                                <FiX size={14} />
                            </button>
                        </span>
                    )}
                    {filters.category && (
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-sm">
                            Category: {categories.find(c => c._id === filters.category)?.name}
                            <button onClick={() => handleFilterChange('category', '')} className="hover:text-red-400">
                                <FiX size={14} />
                            </button>
                        </span>
                    )}
                    {filters.division && (
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-sm">
                            Division: {filters.division}
                            <button onClick={() => handleFilterChange('division', '')} className="hover:text-red-400">
                                <FiX size={14} />
                            </button>
                        </span>
                    )}
                </div>
            )}

            {/* Transactions List */}
            <div className="card p-8 mb-10">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="spinner"></div>
                    </div>
                ) : transactions.length > 0 ? (
                    <TransactionList
                        transactions={transactions}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                ) : (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4">📋</div>
                        <p className="text-xl font-medium text-slate-400">No transactions found</p>
                        <p className="text-sm text-slate-500 mt-2 mb-6">
                            {hasActiveFilters ? 'Try adjusting your filters' : 'Add your first transaction to get started'}
                        </p>
                        <button onClick={() => setShowModal(true)} className="btn btn-primary">
                            <FiPlus size={18} />
                            Add Transaction
                        </button>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="btn btn-ghost disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span className="text-slate-400 px-4">
                        Page {page} of {totalPages}
                    </span>
                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="btn btn-ghost disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Floating Add Button */}
            <button
                onClick={() => setShowModal(true)}
                className="fab"
            >
                <FiPlus size={28} />
            </button>

            {/* Add/Edit Transaction Modal */}
            <AddTransactionModal
                isOpen={showModal}
                onClose={handleModalClose}
                onSuccess={handleTransactionSuccess}
                editTransaction={editTransaction}
            />
        </div>
    );
};

export default History;

import { useState, useEffect } from 'react';
import { FiPlus, FiCreditCard, FiArrowRight, FiEdit2, FiTrash2, FiDollarSign } from 'react-icons/fi';
import { accountAPI } from '../services/api';
import { format } from 'date-fns';

const accountIcons = {
    cash: '💵',
    bank: '🏦',
    credit: '💳',
    wallet: '👛',
    other: '💰'
};

const Accounts = () => {
    const [accounts, setAccounts] = useState([]);
    const [transfers, setTransfers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAccountModal, setShowAccountModal] = useState(false);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [editAccount, setEditAccount] = useState(null);
    const [accountForm, setAccountForm] = useState({
        name: '',
        type: 'cash',
        balance: '',
        color: '#6366f1'
    });
    const [transferForm, setTransferForm] = useState({
        fromAccountId: '',
        toAccountId: '',
        amount: '',
        description: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [accRes, transRes] = await Promise.all([
                accountAPI.getAll(),
                accountAPI.getTransfers({ limit: 10 })
            ]);
            setAccounts(accRes.data.accounts);
            setTransfers(transRes.data.transfers);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAccountSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editAccount) {
                await accountAPI.update(editAccount._id, {
                    ...accountForm,
                    balance: parseFloat(accountForm.balance) || 0
                });
            } else {
                await accountAPI.create({
                    ...accountForm,
                    balance: parseFloat(accountForm.balance) || 0
                });
            }
            fetchData();
            closeAccountModal();
        } catch (error) {
            alert('Failed to save account');
        }
    };

    const handleTransferSubmit = async (e) => {
        e.preventDefault();
        try {
            await accountAPI.transfer({
                ...transferForm,
                amount: parseFloat(transferForm.amount)
            });
            fetchData();
            closeTransferModal();
        } catch (error) {
            alert(error.response?.data?.message || 'Transfer failed');
        }
    };

    const handleDeleteAccount = async (account) => {
        if (window.confirm(`Are you sure you want to delete "${account.name}"?`)) {
            try {
                await accountAPI.delete(account._id);
                fetchData();
            } catch (error) {
                alert('Failed to delete account');
            }
        }
    };

    const openEditAccount = (account) => {
        setEditAccount(account);
        setAccountForm({
            name: account.name,
            type: account.type,
            balance: account.balance.toString(),
            color: account.color || '#6366f1'
        });
        setShowAccountModal(true);
    };

    const closeAccountModal = () => {
        setShowAccountModal(false);
        setEditAccount(null);
        setAccountForm({ name: '', type: 'cash', balance: '', color: '#6366f1' });
    };

    const closeTransferModal = () => {
        setShowTransferModal(false);
        setTransferForm({ fromAccountId: '', toAccountId: '', amount: '', description: '' });
    };

    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

    if (loading) {
        return (
            <div className="w-full max-w-6xl mx-auto px-6 py-8 flex items-center justify-center min-h-[400px]">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-6xl mx-auto px-6 py-8 page-enter">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="text-center md:text-left">
                    <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Accounts
                    </h1>
                    <p className="text-slate-400">Manage your accounts and transfers</p>
                </div>

                <div className="flex items-center justify-center gap-4">
                    <button
                        onClick={() => setShowTransferModal(true)}
                        className="btn btn-ghost"
                        disabled={accounts.length < 2}
                    >
                        <FiArrowRight size={18} />
                        Transfer
                    </button>
                    <button
                        onClick={() => setShowAccountModal(true)}
                        className="btn btn-primary"
                    >
                        <FiPlus size={18} />
                        Add Account
                    </button>
                </div>
            </div>

            {/* Total Balance Card */}
            <div className="stat-card mb-10 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/30">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-sm mb-3 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                            Total Balance
                        </p>
                        <p className={`text-5xl font-bold ${totalBalance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            ₹{totalBalance.toLocaleString()}
                        </p>
                        <p className="text-slate-400 text-sm mt-3">
                            {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'}
                        </p>
                    </div>
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 text-indigo-300">
                        <FiDollarSign size={48} />
                    </div>
                </div>
            </div>

            {/* Accounts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
                {accounts.map(account => (
                    <div
                        key={account._id}
                        className="card p-6 group hover:scale-[1.02] transition-transform"
                        style={{ borderColor: account.color + '40' }}
                    >
                        <div className="flex items-start justify-between mb-5">
                            <div className="flex items-center gap-4">
                                <div
                                    className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
                                    style={{ backgroundColor: account.color + '20' }}
                                >
                                    {accountIcons[account.type] || '💰'}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-white">{account.name}</h3>
                                    <p className="text-sm text-slate-400 capitalize">{account.type}</p>
                                </div>
                            </div>

                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => openEditAccount(account)}
                                    className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white"
                                >
                                    <FiEdit2 size={16} />
                                </button>
                                <button
                                    onClick={() => handleDeleteAccount(account)}
                                    className="p-2 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400"
                                >
                                    <FiTrash2 size={16} />
                                </button>
                            </div>
                        </div>

                        <p className={`text-3xl font-bold ${account.balance >= 0 ? 'text-white' : 'text-red-400'}`}>
                            ₹{account.balance.toLocaleString()}
                        </p>
                    </div>
                ))}

                {accounts.length === 0 && (
                    <div className="col-span-full text-center py-16">
                        <div className="text-6xl mb-4">💳</div>
                        <p className="text-xl font-medium text-slate-400">No accounts yet</p>
                        <p className="text-sm text-slate-500 mt-2 mb-6">Create your first account to start managing your finances</p>
                        <button
                            onClick={() => setShowAccountModal(true)}
                            className="btn btn-primary"
                        >
                            <FiPlus size={18} />
                            Add Account
                        </button>
                    </div>
                )}
            </div>

            {/* Recent Transfers */}
            <div className="card p-8">
                <div className="flex items-center gap-3 mb-6">
                    <span className="w-1.5 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></span>
                    <h3 className="text-xl font-semibold text-white">Recent Transfers</h3>
                </div>
                <div className="space-y-4 max-h-[400px] overflow-y-auto">
                    {transfers.map(transfer => (
                        <div
                            key={transfer._id}
                            className="flex items-center gap-5 p-5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors"
                        >
                            <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                <FiArrowRight size={22} />
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-white text-lg">
                                    {transfer.fromAccount?.name || 'Unknown'} → {transfer.toAccount?.name || 'Unknown'}
                                </p>
                                {transfer.description && (
                                    <p className="text-sm text-slate-400 mt-1">{transfer.description}</p>
                                )}
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-white text-lg">₹{transfer.amount.toLocaleString()}</p>
                                <p className="text-xs text-slate-500 mt-1">
                                    {format(new Date(transfer.date), 'MMM d, yyyy')}
                                </p>
                            </div>
                        </div>
                    ))}

                    {transfers.length === 0 && (
                        <div className="text-center py-12">
                            <div className="text-5xl mb-4">↔️</div>
                            <p className="text-lg font-medium text-slate-400">No transfers yet</p>
                            <p className="text-sm text-slate-500 mt-2">Transfer money between accounts to see history here</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Account Modal */}
            {showAccountModal && (
                <div className="modal-overlay" onClick={closeAccountModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="p-6 border-b border-slate-700">
                            <h2 className="text-xl font-bold">
                                {editAccount ? 'Edit Account' : 'Add Account'}
                            </h2>
                        </div>
                        <form onSubmit={handleAccountSubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Account Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="My Savings"
                                    value={accountForm.name}
                                    onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                                    className="input"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Account Type</label>
                                <select
                                    value={accountForm.type}
                                    onChange={(e) => setAccountForm({ ...accountForm, type: e.target.value })}
                                    className="select"
                                >
                                    <option value="cash">💵 Cash</option>
                                    <option value="bank">🏦 Bank Account</option>
                                    <option value="credit">💳 Credit Card</option>
                                    <option value="wallet">👛 Wallet</option>
                                    <option value="other">💰 Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Initial Balance</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={accountForm.balance}
                                    onChange={(e) => setAccountForm({ ...accountForm, balance: e.target.value })}
                                    className="input"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Color</label>
                                <input
                                    type="color"
                                    value={accountForm.color}
                                    onChange={(e) => setAccountForm({ ...accountForm, color: e.target.value })}
                                    className="w-full h-12 rounded-xl cursor-pointer"
                                />
                            </div>
                            <button type="submit" className="btn btn-primary w-full">
                                {editAccount ? 'Update Account' : 'Create Account'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Transfer Modal */}
            {showTransferModal && (
                <div className="modal-overlay" onClick={closeTransferModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="p-6 border-b border-slate-700">
                            <h2 className="text-xl font-bold">Transfer Between Accounts</h2>
                        </div>
                        <form onSubmit={handleTransferSubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">From Account</label>
                                <select
                                    required
                                    value={transferForm.fromAccountId}
                                    onChange={(e) => setTransferForm({ ...transferForm, fromAccountId: e.target.value })}
                                    className="select"
                                >
                                    <option value="">Select account</option>
                                    {accounts.map(acc => (
                                        <option key={acc._id} value={acc._id}>
                                            {acc.name} (₹{acc.balance.toLocaleString()})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">To Account</label>
                                <select
                                    required
                                    value={transferForm.toAccountId}
                                    onChange={(e) => setTransferForm({ ...transferForm, toAccountId: e.target.value })}
                                    className="select"
                                >
                                    <option value="">Select account</option>
                                    {accounts.filter(a => a._id !== transferForm.fromAccountId).map(acc => (
                                        <option key={acc._id} value={acc._id}>
                                            {acc.name} (₹{acc.balance.toLocaleString()})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Amount</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    required
                                    placeholder="0.00"
                                    value={transferForm.amount}
                                    onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                                    className="input"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Description (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Transfer note..."
                                    value={transferForm.description}
                                    onChange={(e) => setTransferForm({ ...transferForm, description: e.target.value })}
                                    className="input"
                                />
                            </div>
                            <button type="submit" className="btn btn-primary w-full">
                                Transfer
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Accounts;

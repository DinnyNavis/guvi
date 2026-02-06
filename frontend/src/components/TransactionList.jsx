import { format } from 'date-fns';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

const categoryIcons = {
    'Salary': '💼',
    'Freelance': '💻',
    'Investment': '📈',
    'Gift': '🎁',
    'Food': '🍔',
    'Fuel': '⛽',
    'Transport': '🚗',
    'Shopping': '🛍️',
    'Entertainment': '🎬',
    'Movie': '🎥',
    'Medical': '💊',
    'Bills': '📄',
    'Loan': '💳',
    'Education': '📚',
    'Other Income': '💰',
    'Other Expense': '💸'
};

const TransactionList = ({
    transactions = [],
    onEdit,
    onDelete,
    showActions = true
}) => {
    if (transactions.length === 0) {
        return (
            <div className="text-center py-12 text-slate-500">
                <p className="text-4xl mb-4">📭</p>
                <p>No transactions found</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {transactions.map((transaction) => {
                const isIncome = transaction.type === 'income';
                const canEdit = transaction.canEdit;
                const icon = categoryIcons[transaction.category] || (isIncome ? '💰' : '💸');

                return (
                    <div
                        key={transaction._id}
                        className="transaction-item group"
                    >
                        {/* Icon */}
                        <div
                            className="transaction-icon"
                            style={{
                                background: isIncome
                                    ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(22, 163, 74, 0.2) 100%)'
                                    : 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 38, 0.2) 100%)'
                            }}
                        >
                            {icon}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-white truncate">
                                    {transaction.description}
                                </h4>
                                <span className={`badge ${isIncome ? 'badge-income' : 'badge-expense'}`}>
                                    {transaction.type}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-slate-400">
                                <span>{transaction.category}</span>
                                <span>•</span>
                                <span className={`badge ${transaction.division === 'office' ? 'badge-office' : 'badge-personal'}`}>
                                    {transaction.division}
                                </span>
                                <span>•</span>
                                <span>{format(new Date(transaction.date), 'MMM d, yyyy')}</span>
                            </div>
                        </div>

                        {/* Amount */}
                        <div className="text-right">
                            <p className={`text-lg font-bold ${isIncome ? 'text-green-400' : 'text-red-400'}`}>
                                {isIncome ? '+' : '-'}₹{transaction.amount.toLocaleString()}
                            </p>
                            <p className="text-xs text-slate-500">
                                {format(new Date(transaction.date), 'h:mm a')}
                            </p>
                        </div>

                        {/* Actions */}
                        {showActions && (
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                {canEdit && (
                                    <button
                                        onClick={() => onEdit?.(transaction)}
                                        className="p-2 rounded-lg hover:bg-indigo-500/20 text-slate-400 hover:text-indigo-400 transition-all"
                                        title="Edit"
                                    >
                                        <FiEdit2 size={16} />
                                    </button>
                                )}
                                <button
                                    onClick={() => onDelete?.(transaction)}
                                    className="p-2 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all"
                                    title="Delete"
                                >
                                    <FiTrash2 size={16} />
                                </button>
                                {!canEdit && (
                                    <span className="text-xs text-slate-500 ml-2">
                                        Edit locked
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default TransactionList;

import { FiTrendingUp, FiTrendingDown, FiDollarSign } from 'react-icons/fi';

const StatsCard = ({ title, amount, type = 'default', icon: CustomIcon, trend }) => {
    const getCardStyle = () => {
        switch (type) {
            case 'income':
                return 'stat-card income';
            case 'expense':
                return 'stat-card expense';
            default:
                return 'stat-card';
        }
    };

    const getAmountColor = () => {
        switch (type) {
            case 'income':
                return 'text-green-400';
            case 'expense':
                return 'text-red-400';
            default:
                return 'text-indigo-400';
        }
    };

    const getIcon = () => {
        if (CustomIcon) return <CustomIcon size={24} />;
        switch (type) {
            case 'income':
                return <FiTrendingUp size={24} />;
            case 'expense':
                return <FiTrendingDown size={24} />;
            default:
                return <FiDollarSign size={24} />;
        }
    };

    return (
        <div className={getCardStyle()}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-slate-400 text-sm font-medium mb-2">{title}</p>
                    <p className={`text-2xl md:text-3xl font-bold ${getAmountColor()}`}>
                        ₹{typeof amount === 'number' ? amount.toLocaleString() : amount}
                    </p>
                    {trend && (
                        <p className={`text-sm mt-2 ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from last period
                        </p>
                    )}
                </div>
                <div className={`p-3 rounded-xl ${type === 'income'
                        ? 'bg-green-500/20 text-green-400'
                        : type === 'expense'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-indigo-500/20 text-indigo-400'
                    }`}>
                    {getIcon()}
                </div>
            </div>
        </div>
    );
};

export default StatsCard;

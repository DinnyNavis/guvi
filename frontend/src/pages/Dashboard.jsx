import { useState, useEffect } from 'react';
import { FiPlus, FiTrendingUp, FiTrendingDown, FiDollarSign, FiCalendar, FiActivity } from 'react-icons/fi';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, AreaChart, Area } from 'recharts';
import StatsCard from '../components/StatsCard';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import { statsAPI, transactionAPI } from '../services/api';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

// Loading Skeleton Component
const DashboardSkeleton = () => (
    <div className="w-full max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
                <div className="skeleton h-10 w-48 mb-3"></div>
                <div className="skeleton h-5 w-64"></div>
            </div>
            <div className="skeleton h-12 w-40"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
            {[1, 2, 3].map(i => (
                <div key={i} className="card p-8">
                    <div className="skeleton h-5 w-28 mb-4"></div>
                    <div className="skeleton h-12 w-36"></div>
                </div>
            ))}
        </div>
    </div>
);

const Dashboard = () => {
    const [period, setPeriod] = useState('month');
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState(null);
    const [trendData, setTrendData] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editTransaction, setEditTransaction] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, [period]);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [dashRes, trendRes] = await Promise.all([
                statsAPI.getDashboard({ period }),
                statsAPI.getTrend({ months: 6 })
            ]);
            setDashboardData(dashRes.data);
            setTrendData(trendRes.data.trend);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (transaction) => {
        setEditTransaction(transaction);
        setShowModal(true);
    };

    const handleDelete = async (transaction) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            try {
                await transactionAPI.delete(transaction._id);
                fetchDashboardData();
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
        fetchDashboardData();
        handleModalClose();
    };

    // Prepare chart data
    const categoryChartData = dashboardData?.categoryBreakdown
        ? Object.entries(dashboardData.categoryBreakdown).map(([name, data], index) => ({
            name,
            value: data.expense || 0,
            fill: COLORS[index % COLORS.length]
        })).filter(item => item.value > 0).slice(0, 8)
        : [];

    const divisionData = dashboardData?.divisionBreakdown
        ? [
            { name: 'Personal', income: dashboardData.divisionBreakdown.personal.income, expense: dashboardData.divisionBreakdown.personal.expense },
            { name: 'Office', income: dashboardData.divisionBreakdown.office.income, expense: dashboardData.divisionBreakdown.office.expense }
        ]
        : [];

    if (loading && !dashboardData) {
        return <DashboardSkeleton />;
    }

    return (
        <div className="w-full max-w-6xl mx-auto px-6 py-8 page-enter">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="text-center md:text-left">
                    <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Dashboard
                    </h1>
                    <p className="text-slate-400 flex items-center justify-center md:justify-start gap-2">
                        <FiActivity className="text-indigo-400" />
                        Track your financial journey
                    </p>
                </div>

                {/* Period Selector */}
                <div className="flex items-center justify-center gap-3 glass px-5 py-3 rounded-2xl">
                    <FiCalendar className="text-indigo-400" size={20} />
                    <select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                        className="select w-auto bg-transparent border-none text-white"
                    >
                        <option value="week">This Week</option>
                        <option value="month">This Month</option>
                        <option value="year">This Year</option>
                    </select>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                <StatsCard
                    title="Total Income"
                    amount={dashboardData?.income || 0}
                    type="income"
                />
                <StatsCard
                    title="Total Expenses"
                    amount={dashboardData?.expense || 0}
                    type="expense"
                />
                <StatsCard
                    title="Net Balance"
                    amount={dashboardData?.balance || 0}
                    type={dashboardData?.balance >= 0 ? 'income' : 'expense'}
                    icon={FiDollarSign}
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                {/* Category Breakdown */}
                <div className="chart-container">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="w-1.5 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></span>
                        <h3 className="text-xl font-semibold text-white">Expense by Category</h3>
                    </div>
                    <div className="h-80">
                        {categoryChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryChartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={110}
                                        paddingAngle={4}
                                        dataKey="value"
                                    >
                                        {categoryChartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} stroke="transparent" />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(value) => `₹${value.toLocaleString()}`}
                                        contentStyle={{
                                            background: 'rgba(26, 31, 53, 0.95)',
                                            border: '1px solid #3d4558',
                                            borderRadius: '12px'
                                        }}
                                    />
                                    <Legend verticalAlign="bottom" height={40} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center">
                                <div className="text-5xl mb-4">📊</div>
                                <p className="text-lg font-medium text-slate-400">No expense data yet</p>
                                <p className="text-sm text-slate-500 mt-2">Add expenses to see breakdown</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Division Breakdown */}
                <div className="chart-container">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="w-1.5 h-8 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full"></span>
                        <h3 className="text-xl font-semibold text-white">Personal vs Office</h3>
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={divisionData} barGap={12}>
                                <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" axisLine={false} tickLine={false} />
                                <Tooltip
                                    formatter={(value) => `₹${value.toLocaleString()}`}
                                    contentStyle={{
                                        background: 'rgba(26, 31, 53, 0.95)',
                                        border: '1px solid #3d4558',
                                        borderRadius: '12px'
                                    }}
                                />
                                <Legend verticalAlign="top" height={40} />
                                <Bar dataKey="income" name="Income" fill="#10b981" radius={[8, 8, 0, 0]} maxBarSize={60} />
                                <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[8, 8, 0, 0]} maxBarSize={60} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Trend Chart */}
            <div className="chart-container mb-10">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <span className="w-1.5 h-8 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full"></span>
                        <h3 className="text-xl font-semibold text-white">Income vs Expense Trend</h3>
                    </div>
                    <span className="text-sm text-slate-400 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700">
                        Last 6 months
                    </span>
                </div>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendData}>
                            <defs>
                                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="month" stroke="#64748b" axisLine={false} tickLine={false} />
                            <YAxis stroke="#64748b" axisLine={false} tickLine={false} />
                            <Tooltip
                                formatter={(value) => `₹${value.toLocaleString()}`}
                                contentStyle={{
                                    background: 'rgba(26, 31, 53, 0.95)',
                                    border: '1px solid #3d4558',
                                    borderRadius: '12px'
                                }}
                            />
                            <Legend verticalAlign="top" height={40} />
                            <Area
                                type="monotone"
                                dataKey="income"
                                name="Income"
                                stroke="#10b981"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorIncome)"
                            />
                            <Area
                                type="monotone"
                                dataKey="expense"
                                name="Expense"
                                stroke="#ef4444"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorExpense)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="card p-8">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <span className="w-1.5 h-8 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full"></span>
                        <h3 className="text-xl font-semibold text-white">Recent Transactions</h3>
                    </div>
                    <a
                        href="/history"
                        className="text-indigo-400 text-sm hover:text-indigo-300 transition-colors flex items-center gap-2"
                    >
                        View all →
                    </a>
                </div>
                <TransactionList
                    transactions={dashboardData?.recentTransactions || []}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </div>

            {/* Floating Add Button */}
            <button
                onClick={() => setShowModal(true)}
                className="fab"
            >
                <FiPlus size={28} />
            </button>

            {/* Add Transaction Modal */}
            <AddTransactionModal
                isOpen={showModal}
                onClose={handleModalClose}
                onSuccess={handleTransactionSuccess}
                editTransaction={editTransaction}
            />
        </div>
    );
};

export default Dashboard;

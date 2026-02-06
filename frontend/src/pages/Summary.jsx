import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { FiCalendar } from 'react-icons/fi';
import { statsAPI } from '../services/api';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#0ea5e9', '#a855f7'];

const Summary = () => {
    const [loading, setLoading] = useState(true);
    const [summaryData, setSummaryData] = useState(null);
    const [type, setType] = useState('expense');
    const [dateRange, setDateRange] = useState({
        startDate: '',
        endDate: ''
    });

    useEffect(() => {
        fetchSummaryData();
    }, [type, dateRange]);

    const fetchSummaryData = async () => {
        setLoading(true);
        try {
            const params = { type };
            if (dateRange.startDate) params.startDate = dateRange.startDate;
            if (dateRange.endDate) params.endDate = dateRange.endDate;

            const res = await statsAPI.getCategorySummary(params);
            setSummaryData(res.data);
        } catch (error) {
            console.error('Failed to fetch summary:', error);
        } finally {
            setLoading(false);
        }
    };

    const chartData = summaryData?.categories?.map((cat, index) => ({
        name: cat.category,
        value: cat.total,
        percentage: cat.percentage,
        fill: COLORS[index % COLORS.length]
    })) || [];

    return (
        <div className="w-full max-w-6xl mx-auto px-6 py-8 page-enter">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="text-center md:text-left">
                    <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Category Summary
                    </h1>
                    <p className="text-slate-400">Overview of your spending by category</p>
                </div>

                {/* Type Toggle */}
                <div className="tabs mx-auto md:mx-0">
                    <button
                        onClick={() => setType('expense')}
                        className={`tab ${type === 'expense' ? 'active' : ''}`}
                    >
                        Expenses
                    </button>
                    <button
                        onClick={() => setType('income')}
                        className={`tab ${type === 'income' ? 'active' : ''}`}
                    >
                        Income
                    </button>
                </div>
            </div>

            {/* Date Range Filter */}
            <div className="card p-8 mb-10">
                <div className="flex items-center gap-3 mb-6">
                    <FiCalendar className="text-indigo-400" size={24} />
                    <h3 className="text-xl font-semibold text-white">Date Range</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">Start Date</label>
                        <input
                            type="date"
                            value={dateRange.startDate}
                            onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                            className="input"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">End Date</label>
                        <input
                            type="date"
                            value={dateRange.endDate}
                            onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                            className="input"
                        />
                    </div>
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="spinner"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Pie Chart */}
                    <div className="chart-container">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="w-1.5 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></span>
                            <h3 className="text-xl font-semibold text-white">
                                {type === 'expense' ? 'Expense' : 'Income'} Distribution
                            </h3>
                        </div>
                        <div className="h-80">
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={70}
                                            outerRadius={110}
                                            paddingAngle={4}
                                            dataKey="value"
                                        >
                                            {chartData.map((entry, index) => (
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
                                    <p className="text-lg font-medium text-slate-400">No data available</p>
                                    <p className="text-sm text-slate-500 mt-2">Add transactions to see the breakdown</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Category Breakdown List */}
                    <div className="chart-container">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <span className="w-1.5 h-8 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full"></span>
                                <h3 className="text-xl font-semibold text-white">Category Breakdown</h3>
                            </div>
                            {summaryData?.total && (
                                <span className="text-lg font-bold text-indigo-400">
                                    ₹{summaryData.total.toLocaleString()}
                                </span>
                            )}
                        </div>
                        <div className="space-y-4 max-h-[320px] overflow-y-auto pr-2">
                            {chartData.length > 0 ? (
                                chartData.map((item, index) => (
                                    <div key={index} className="p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className="w-4 h-4 rounded-full"
                                                    style={{ backgroundColor: item.fill }}
                                                ></div>
                                                <span className="font-medium text-white">{item.name}</span>
                                            </div>
                                            <span className="font-bold text-white">₹{item.value.toLocaleString()}</span>
                                        </div>
                                        <div className="w-full bg-slate-700 rounded-full h-2">
                                            <div
                                                className="h-2 rounded-full transition-all"
                                                style={{
                                                    width: `${item.percentage}%`,
                                                    backgroundColor: item.fill
                                                }}
                                            ></div>
                                        </div>
                                        <div className="text-right mt-2">
                                            <span className="text-sm text-slate-400">{item.percentage.toFixed(1)}%</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-12">
                                    <div className="text-5xl mb-4">📋</div>
                                    <p className="text-lg font-medium text-slate-400">No categories found</p>
                                    <p className="text-sm text-slate-500 mt-2">Add transactions to see breakdown</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Summary;

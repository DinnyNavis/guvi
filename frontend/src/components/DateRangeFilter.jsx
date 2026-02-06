import { FiCalendar } from 'react-icons/fi';

const DateRangeFilter = ({
    startDate,
    endDate,
    onStartDateChange,
    onEndDateChange,
    onApply,
    onClear
}) => {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <FiCalendar className="text-slate-400" />
                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => onStartDateChange(e.target.value)}
                    className="input py-2 text-sm"
                    placeholder="Start date"
                />
            </div>
            <span className="text-slate-400">to</span>
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <input
                    type="date"
                    value={endDate}
                    onChange={(e) => onEndDateChange(e.target.value)}
                    className="input py-2 text-sm"
                    placeholder="End date"
                />
            </div>
            <div className="flex gap-2">
                <button
                    onClick={onApply}
                    className="btn btn-primary py-2 px-4 text-sm"
                >
                    Apply
                </button>
                <button
                    onClick={onClear}
                    className="btn btn-ghost py-2 px-4 text-sm"
                >
                    Clear
                </button>
            </div>
        </div>
    );
};

export default DateRangeFilter;

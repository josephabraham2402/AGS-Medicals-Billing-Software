import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

// Constants moved outside to prevent re-renders
const TOOLTIP_STYLE = { 
    borderRadius: '8px', 
    border: 'none', 
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
};
const TOOLTIP_CURSOR = { fill: 'transparent' };
const XAXIS_TICK = { fill: '#9CA3AF', fontSize: 12 };
const BAR_RADIUS = [4, 4, 4, 4];
const BAR_FILL = "#90939aff";

// Helper function outside component
function getWeekNumber(d) {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    var weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return weekNo;
}

export default function SalesChart({ rawData = [] }) {
    const [filter, setFilter] = useState("week");

    // FIX: Use useMemo instead of useState + useEffect
    // This calculates chartData immediately when filter or rawData changes,
    // without triggering an extra render.
    const chartData = useMemo(() => {
        // 1. Initialize Buckets
        let buckets = [];
        
        if (filter === 'week') {
            buckets = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
                .map(name => ({ name, sales: 0 }));
        } else if (filter === 'month') {
            buckets = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5']
                .map(name => ({ name, sales: 0 }));
        } else if (filter === 'year') {
            buckets = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                .map(name => ({ name, sales: 0 }));
        }

        // 2. Process Raw Data
        if (rawData && rawData.length > 0) {
            const today = new Date();
            
            rawData.forEach(item => {
                const date = new Date(item.createdAt);
                if (isNaN(date)) return;
                
                const amount = parseFloat(item.finalAmount) || 0;

                // --- WEEK LOGIC ---
                if (filter === 'week') {
                    if (date.getFullYear() === today.getFullYear()) {
                        const currentWeek = getWeekNumber(today);
                        const itemWeek = getWeekNumber(date);
                        
                        if (currentWeek === itemWeek) {
                            let dayIndex = date.getDay() - 1;
                            if (dayIndex === -1) dayIndex = 6; // Sunday
                            
                            if (buckets[dayIndex]) {
                                buckets[dayIndex].sales += amount;
                            }
                        }
                    }
                }

                // --- MONTH LOGIC ---
                else if (filter === 'month') {
                    if (date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear()) {
                        const dayDate = date.getDate();
                        const weekIndex = Math.ceil(dayDate / 7) - 1;
                        if (buckets[weekIndex]) {
                            buckets[weekIndex].sales += amount;
                        }
                    }
                }

                // --- YEAR LOGIC ---
                else if (filter === 'year') {
                    if (date.getFullYear() === today.getFullYear()) {
                        const monthIndex = date.getMonth();
                        if (buckets[monthIndex]) {
                            buckets[monthIndex].sales += amount;
                        }
                    }
                }
            });
        }

        return buckets.map(bucket => ({
            ...bucket,
            sales: parseFloat(bucket.sales.toFixed(2))
        }));
    }, [filter, rawData]); // Recalculate only when these change

    return (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 ">
            <div className="flex justify-between items-center mb-10">
                <h2 className="text-lg font-bold text-gray-900">Sales Analytics</h2>
                
                <select 
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="border border-gray-300 text-gray-600 text-sm rounded-lg p-2.5 bg-white focus:ring-[#6B7280] focus:border-[#6B7280] outline-none"
                >
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="year">This Year</option>
                </select>
            </div>

            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barSize={20}>
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={XAXIS_TICK} 
                            dy={10}
                        />
                        <Tooltip 
                            cursor={TOOLTIP_CURSOR}
                            contentStyle={TOOLTIP_STYLE}
                        />
                        <Bar 
                            dataKey="sales" 
                            fill={BAR_FILL}
                            radius={BAR_RADIUS} 
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
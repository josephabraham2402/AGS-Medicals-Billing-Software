import { useEffect, useState } from "react";
import DashTab from "../components/DashTab";
import SalesChart from "../components/SalesChart";
import TopSelling from "../components/TopSelling";
import RecentInvoice from "../components/RecentInvoice";
import { Link } from 'react-router-dom';

export default function Dashboard() {
    // Initial State
    const [stats, setStats] = useState({
        totalSales: 0,
        billCount: 0,
        totalMedicines: 0,
        lowStockCount: 0,
        topSelling: [], // List of top items
        salesData: [],
        recentInvoices: []   // Raw invoice list for the chart
    });

    // Fetch Real Data on Mount
    useEffect(() => {
        const fetchStats = async () => {
            if (window.api && window.api.getDashboardStats) {
                const response = await window.api.getDashboardStats();
                if (response.success) {
                    setStats(response.data);
                }
            }
        };
        fetchStats();
    }, []);

    // Define Cards Data dynamically
    const dashboardData = [
        { 
            id: 1, 
            heading: "Total Sales", 
            amount: stats.totalSales.toLocaleString('en-IN'), 
            sub: "Rupees" 
        },
        { 
            id: 2, 
            heading: "Bill Generated", 
            amount: stats.billCount, 
            sub: "Invoices" 
        },
        { 
            id: 3, 
            heading: "Total Medicines", 
            amount: stats.totalMedicines, 
            sub: "Active Products" 
        },
        { 
            id: 4, 
            heading: "Low Stock Alert", 
            amount: stats.lowStockCount, 
            sub: "Items < Min Level" 
        },
    ];

    return (
        <div className="px-5 pt-5">
            {/* 4 tabs */}
            <div className="flex justify-between gap-4">
                {dashboardData.map((item) => (
                    <DashTab
                        key={item.id}
                        heading={item.heading}
                        amount={item.amount}
                        sub={item.sub}
                    />
                ))}
            </div>

            <div className="flex gap-5">
                <div className="mt-5 w-2/3">
                    {/* Pass raw sales data to the chart component */}
                    <SalesChart rawData={stats.salesData} />
                </div>
                
                {/* top selling */}
                <div className="w-1/3 bg-white p-5 rounded-xl shadow-md border border-gray-100 mt-5 h-fit">
                    <div className="flex justify-between items-center mb-4">
                        <p className="text-lg font-bold text-gray-900">Top Selling</p>
                        <Link to="/inventory" className="text-[#0D9488] text-sm font-semibold cursor-pointer hover:underline">View All Meds</Link>
                    </div>
                    
                    {/* SCROLLABLE CONTAINER */}
                    <div className="h-[19rem] overflow-y-auto no-scrollbar">
                        {stats.topSelling && stats.topSelling.length > 0 ? (
                            stats.topSelling.map((item) => (
                                <TopSelling
                                    key={item.id}
                                    name={item.name}
                                    batch={item.batch}
                                    amount={item.amount}
                                    count={item.count}
                                />
                            ))
                        ) : (
                            <p className="text-gray-400 text-center py-10">No sales data yet.</p>
                        )}
                    </div>
                </div>
            </div>
            <div className="py-5">
                 <RecentInvoice invoices={stats.recentInvoices} />
            </div>
        </div>
    )
}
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
        totalProfit: 0,
        totalExpense: 0,  
        totalMisc: 0,
        lowStockCount: 0,
        lowStockList: [],
        topSelling: [], 
        salesData: [],
        recentInvoices: [],
        companyList: [] 
    });

    const [selectedCompany, setSelectedCompany] = useState(null);
    const [expandedBatchId, setExpandedBatchId] = useState(null);
    const [showLowStockModal, setShowLowStockModal] = useState(false);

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

    const handleCloseModal = () => {
        setSelectedCompany(null);
        setExpandedBatchId(null);
        setShowLowStockModal(false); // ✅ Close Low Stock Modal
    };

    const toggleBatch = (batchId) => {
        if (expandedBatchId === batchId) {
            setExpandedBatchId(null);
        } else {
            setExpandedBatchId(batchId);
        }
    };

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
            heading: "Total Profit", 
            amount: stats.totalProfit.toLocaleString('en-IN'), 
            sub: "Net Earnings" 
        },
        { 
            id: 3, 
            heading: "Total Expense", 
            amount: stats.totalExpense.toLocaleString('en-IN'),
            sub: `(Misc: ₹${stats.totalMisc.toLocaleString('en-IN')})` 
        },
        { 
            id: 4, 
            heading: "Bill Generated", 
            amount: stats.billCount, 
            sub: "Invoices" 
        },
        { 
            id: 5, 
            heading: "Total Medicines", 
            amount: stats.totalMedicines, 
            sub: "Active Products" 
        },
        { 
            id: 6, 
            heading: "Low Stock Alert", 
            amount: stats.lowStockCount, 
            sub: "Items < Min Level (30)" 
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
                        isActive={item.id === 6} // Activates pointer cursor & scale effect
                        onClick={() => item.id === 6 && setShowLowStockModal(true)}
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
                <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Distributor Overview</h3>
                    <div className="overflow-x-auto rounded-lg border border-gray-100">
                        {/* Wrapper for Fixed Height Scroll */}
                        <div className="max-h-[500px] overflow-y-auto no-scrollbar">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold sticky top-0 z-10 shadow-sm">
                                    <tr>
                                        <th className="px-4 py-3">Company Name</th>
                                        <th className="px-4 py-3 text-center">Medicines Count</th>
                                        <th className="px-4 py-3 text-right">Total Billed</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm">
                                    {stats.companyList && stats.companyList.length > 0 ? (
                                        stats.companyList.map((comp, idx) => (
                                            <tr 
                                                key={idx} 
                                                onClick={() => setSelectedCompany(comp)} // ✅ Click Handler
                                                className="hover:bg-blue-50 transition-colors cursor-pointer"
                                            >
                                                <td className="px-4 py-3 font-medium text-gray-800">{comp.name}</td>
                                                <td className="px-4 py-3 text-center text-gray-600">{comp.medicineCount}</td>
                                                <td className="px-4 py-3 text-right font-bold text-gray-800">
                                                    ₹{comp.totalBill.toLocaleString('en-IN')}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3" className="px-4 py-6 text-center text-gray-400">
                                                No distributor data available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <div className="py-5">
                 <RecentInvoice invoices={stats.recentInvoices} />
            </div>

            {showLowStockModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-scaleIn">
                        <div className="bg-gray-50 px-6 py-4 border-b border-red-100 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-gray-700 flex items-center gap-2">
                                    ⚠️ Low Stock Alert
                                </h2>
                                <p className="text-sm text-red-400">Items with stock less than 30</p>
                            </div>
                            <button onClick={handleCloseModal} className="text-red-400 hover:text-red-700 text-2xl w-8 h-8 rounded-full hover:bg-red-100 flex items-center justify-center transition-colors">&times;</button>
                        </div>
                        
                        <div className="p-0 max-h-[60vh] overflow-y-auto no-scrollbar">
                             <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold sticky top-0">
                                    <tr>
                                        <th className="px-6 py-3 border-b">Medicine Name</th>
                                        <th className="px-4 py-3 border-b text-center">Batch</th>
                                        <th className="px-4 py-3 border-b text-center">Rack</th>
                                        <th className="px-4 py-3 border-b text-center">Stock</th>
                                        <th className="px-4 py-3 border-b text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm">
                                    {stats.lowStockList && stats.lowStockList.map((item, i) => (
                                        <tr key={i} className="hover:bg-red-50/30">
                                            <td className="px-6 py-3 font-medium text-gray-800">{item.name}</td>
                                            <td className="px-4 py-3 text-center text-gray-500 font-mono text-xs">{item.batch}</td>
                                            <td className="px-4 py-3 text-center text-gray-500">{item.rack}</td>
                                            <td className="px-4 py-3 text-center font-bold text-red-600">{item.stock}</td>
                                            <td className="px-4 py-3 text-center">
                                                {item.stock === 0 ? (
                                                     <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-bold">Out of Stock</span>
                                                ) : (
                                                     <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full font-bold">Low</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {(!stats.lowStockList || stats.lowStockList.length === 0) && (
                                        <tr>
                                            <td colSpan="5" className="p-8 text-center text-gray-400">
                                                Great! No items are low in stock.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        
                         <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
                            <button onClick={handleCloseModal} className="px-5 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {selectedCompany && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden animate-scaleIn flex flex-col max-h-[90vh]">
                        
                        {/* Modal Header */}
                        <div className="bg-[#E2EEFE] px-6 py-4 border-b border-gray-100 flex justify-between items-center shrink-0">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">{selectedCompany.name}</h2>
                                <p className="text-sm text-gray-500">Distributor History</p>
                            </div>
                            <button 
                                onClick={handleCloseModal} 
                                className="text-gray-400 hover:text-gray-700 text-2xl transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/50"
                            >
                                &times;
                            </button>
                        </div>
                        
                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto flex-1">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Total Business</p>
                                    <p className="text-2xl font-bold text-blue-600">₹{selectedCompany.totalBill.toLocaleString('en-IN')}</p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Total Batches</p>
                                    <p className="text-2xl font-bold text-gray-800">{selectedCompany.history.length}</p>
                                </div>
                            </div>

                            <h3 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wide">Purchase History</h3>
                            
                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold">
                                        <tr>
                                            <th className="px-4 py-3 border-b">Date</th>
                                            <th className="px-4 py-3 border-b text-center">Medicines</th>
                                            <th className="px-4 py-3 border-b text-right">Bill Amount</th>
                                            <th className="px-4 py-3 border-b text-center w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 text-sm">
                                        {selectedCompany.history.map((batch) => (
                                            <>
                                                {/* Parent Row (Batch Info) */}
                                                <tr 
                                                    key={batch.id} 
                                                    onClick={() => toggleBatch(batch.id)}
                                                    className={`cursor-pointer transition-colors ${expandedBatchId === batch.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                                                >
                                                    <td className="px-4 py-3 text-gray-700 font-medium">
                                                        {new Date(batch.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </td>
                                                    <td className="px-4 py-3 text-center text-gray-600">
                                                        <span className="bg-white border border-gray-200 px-2 py-1 rounded-md text-xs font-bold">
                                                            {batch.itemsCount} Items
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-bold text-gray-800">
                                                        ₹{batch.amount.toLocaleString('en-IN')}
                                                    </td>
                                                    <td className="px-4 py-3 text-center text-gray-400">
                                                        {expandedBatchId === batch.id ? '▼' : '▶'}
                                                    </td>
                                                </tr>

                                                {/* Expanded Row (Medicine Details) */}
                                                {expandedBatchId === batch.id && (
                                                    <tr className="bg-gray-50/50">
                                                        <td colSpan="4" className="p-4 border-b border-gray-100">
                                                            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                                                                <table className="w-full text-xs">
                                                                    <thead className="bg-gray-100 text-gray-500 font-semibold uppercase">
                                                                        <tr>
                                                                            <th className="px-3 py-2 text-left">Medicine Name</th>
                                                                            <th className="px-3 py-2 text-center">Batch</th>
                                                                            <th className="px-3 py-2 text-center">Rack</th>
                                                                            <th className="px-3 py-2 text-center">Qty</th>
                                                                            <th className="px-3 py-2 text-right">MRP</th>
                                                                            <th className="px-3 py-2 text-right">Buying</th>
                                                                            <th className="px-3 py-2 text-right">Expiry</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody className="divide-y divide-gray-100">
                                                                        {batch.medicines.map((med) => (
                                                                            <tr key={med.id}>
                                                                                <td className="px-3 py-2 font-medium text-gray-800">{med.name}</td>
                                                                                <td className="px-3 py-2 text-center font-mono text-gray-500">{med.batchNumber}</td>
                                                                                <td className="px-3 py-2 text-center text-gray-500">{med.rack}</td>
                                                                                <td className="px-3 py-2 text-center font-bold text-gray-700">{med.quantity}</td>
                                                                                <td className="px-3 py-2 text-right text-gray-500">₹{med.mrp}</td>
                                                                                <td className="px-3 py-2 text-right font-semibold text-blue-600">₹{med.buyingRate}</td>
                                                                                <td className="px-3 py-2 text-right text-red-500">
                                                                                    {new Date(med.expiryDate).toLocaleDateString('en-GB')}
                                                                                </td>
                                                                            </tr>
                                                                        ))}
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end shrink-0">
                            <button 
                                onClick={handleCloseModal} 
                                className="px-5 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
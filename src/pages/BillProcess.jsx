import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";


// Icons
const IconPlus = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="gray" strokeWidth="3"><path d="M12 5v14M5 12h14" /></svg>;
const IconMinus = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="gray" strokeWidth="3"><path d="M5 12h14" /></svg>;

export default function BillProcess() {
    const location = useLocation();
    const navigate = useNavigate();

    // --- STATE ---
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    // [UPDATED] Initialize Invoice Number (Restore if returning, else generate new)
    const [invoiceNumber] = useState(() => 
        location.state?.invoiceNumber || `#INV-${Date.now().toString().slice(-6)}`
    );

    // [NEW] Hold Patient/Doctor data if returning from Billing page
    const [savedCustomerData] = useState({
        customerName: location.state?.customerName || "",
        customerPhone: location.state?.customerPhone || "",
        doctorName: location.state?.doctorName || ""
    });

    const [miscCost, setMiscCost] = useState(() => location.state?.miscCost || 0);

    // [UPDATED] Initialize bill items (Priority: Restore > Add New > Empty)
    const [billItems, setBillItems] = useState(() => {
        // 1. If returning from Billing page (Cancel), restore items
        if (location.state?.billItems) {
            return location.state.billItems;
        }
        // 2. If coming from Inventory with a new item
        if (location.state?.addToBillItem) {
            const item = location.state.addToBillItem;
            return [{ ...item, billQty: 1 }];
        }
        return [];
    });

    // --- EFFECTS ---
    useEffect(() => {
        const fetchInventory = async () => {
            if (window.api && window.api.getMedicines) {
                const response = await window.api.getMedicines();
                if (response.success) {
                    setInventory(response.data);
                }
            }
            setLoading(false);
        };
        fetchInventory();

        if (location.state?.addToBillItem) {
            window.history.replaceState({}, document.title);
        }
    }, []);

    const handleManualQty = (id, value, maxStock) => {
        // Allow empty string for typing
        if (value === "") {
            setBillItems(prev => prev.map(item => item.id === id ? { ...item, billQty: "" } : item));
            return;
        }

        let newQty = parseInt(value, 10);

        if (isNaN(newQty)) return;

        // Validation: Clamp between 1 and Max Stock
        if (newQty > maxStock) newQty = maxStock;
        if (newQty < 1) newQty = 1;

        setBillItems(prev => prev.map(item => item.id === id ? { ...item, billQty: newQty } : item));
    };

    // ✅ NEW: Reset to 1 on Blur if empty
    const handleBlurQty = (id) => {
        setBillItems(prev => prev.map(item => {
            if (item.id === id && (item.billQty === "" || item.billQty === 0)) {
                return { ...item, billQty: 1 };
            }
            return item;
        }));
    };

    const addToBill = (item) => {
        setBillItems(prev => {
            const exists = prev.find(i => i.id === item.id);
            if (exists) {
                // Prevent adding if billQty equals stock quantity
                if (exists.billQty >= item.quantity) return prev;
                return prev.map(i => i.id === item.id ? { ...i, billQty: i.billQty + 1 } : i);
            }
            return [...prev, { ...item, billQty: 1 }];
        });
    };

    const updateQty = (id, delta) => {
        setBillItems(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = item.billQty + delta;
                // Check against stock quantity
                if (newQty > item.quantity) return item;
                return newQty > 0 ? { ...item, billQty: newQty } : item;
            }
            return item;
        }));
    };

    const removeItem = (id) => {
        setBillItems(prev => prev.filter(item => item.id !== id));
    };

    // --- CALCULATIONS ---
    const filteredInventory = inventory.filter(item => {
        const query = searchQuery.toLowerCase();
        // ✅ UPDATED SEARCH LOGIC: Check Name OR Company Name
        return (
            item.name.toLowerCase().includes(query) ||
            (item.batch?.distributor || "").toLowerCase().includes(query)
        );
    });

    const totalItems = billItems.reduce((acc, item) => acc + item.billQty, 0);
    const totalMRP = billItems.reduce((acc, item) => acc + (item.mrp * item.billQty), 0);
    const estimatedTotal = Math.max(0, billItems.reduce((acc, item) => acc + (item.sellingPrice * item.billQty), 0) - miscCost);

    return (
        <div className="flex h-[calc(100vh-72px)] bg-[#F3F4F6] p-6 gap-6 overflow-hidden">

            {/* --- LEFT SIDE: Search & Inventory Stacked --- */}
            <div className="flex-[2] flex flex-col gap-4 overflow-hidden">

                {/* 1. FIND MEDICINES SECTION */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 pb-5 shrink-0">
                    <p className="text-lg font-bold text-gray-700 mb-2">Find Medicines</p>
                    <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                        <img src="images/search.png" alt="search" className="w-5 h-5 opacity-50" />
                        <input
                            type="text"
                            autoFocus
                            placeholder="Search Medicine by name"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-transparent outline-none w-full text-sm text-gray-700 placeholder-gray-400"
                        />
                    </div>
                </div>

                {/* 2. AVAILABLE INVENTORY SECTION */}
                <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 p-4 overflow-hidden">
                    <p className="text-lg font-bold text-gray-700 mb-2">Available Inventory</p>

                    <div className="flex-1 overflow-auto border border-gray-100 rounded-lg no-scrollbar">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-[#F9FAFB] text-gray-600 sticky top-0 z-10">
                                <tr>
                                    <th className="py-3 px-3 text-xs font-bold uppercase w-12 text-center">ID</th>
                                    <th className="py-3 px-3 text-xs font-bold uppercase w-20">Medicine Name</th>
                                    <th className="py-3 px-3 text-xs font-bold uppercase w-20">Company</th>
                                    <th className="py-3 px-3 text-xs font-bold uppercase w-20 text-center">Stock</th>
                                    <th className="py-3 px-3 text-xs font-bold uppercase w-20 text-right">MRP</th>
                                    <th className="py-3 px-3 text-xs font-bold uppercase w-20 text-right">Amount</th>
                                    <th className="py-3 px-3 text-xs font-bold uppercase w-20 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {loading ? (
                                    <tr><td colSpan="6" className="p-4 text-center text-xs text-gray-400">Loading...</td></tr>
                                ) : filteredInventory.length === 0 ? (
                                    <tr><td colSpan="6" className="p-8 text-center text-sm text-gray-400">
                                        No medicines found.
                                    </td></tr>
                                ) : (
                                    filteredInventory.map(item => (
                                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-3 px-3 text-xs text-gray-500 font-mono text-center">#{item.id}</td>
                                            <td className="py-3 px-3">
                                                <p className="text-sm font-medium text-gray-800">{item.name}</p>
                                                <p className="text-[10px] text-gray-400">{item.manufacturer}</p>
                                            </td>
                                            <td className="py-3 px-3 text-xs text-gray-600">
                                                {item.batch?.distributor || "-"}
                                            </td>
                                            <td className={`py-3 px-3 text-xs font-bold text-center ${item.quantity < 10 ? 'text-red-500' : 'text-gray-600'}`}>
                                                {item.quantity}
                                            </td>
                                            <td className="py-3 px-3 text-sm font-semibold text-gray-800 text-right">₹{item.mrp}</td>
                                            <td className="py-3 px-3 text-sm font-semibold text-gray-800 text-right">₹{item.sellingPrice}</td>
                                            <td className="py-3 px-3 text-center">
                                                <button
                                                    onClick={() => addToBill(item)}
                                                    disabled={item.quantity <= 0}
                                                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${item.quantity > 0
                                                        ? 'bg-[#3B82F6] text-white hover:bg-blue-700 shadow-sm active:scale-95'
                                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                        }`}
                                                >
                                                    Add
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* --- RIGHT SIDE: Current Bill --- */}
            <div className="flex-[1.2] flex flex-col bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">

                {/* Header */}
                <div className="p-4  border-b border-gray-200 flex justify-between items-center shadow-md">
                    <p className="font-bold text-lg tracking-wide">Current Selection</p>
                    <div className="text-right">
                        <p className="text-sm font-bold uppercase">Inv Number</p>
                        <p className="font-mono pt-1 text-xs font-bold text-gray-400">{invoiceNumber}</p>
                    </div>
                </div>

                {/* List of Added Meds */}
                <div className="flex-1 overflow-auto p-4 space-y-3 bg-gray-50 no-scrollbar">
                    {billItems.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-300">
                            <svg className="w-12 h-12 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                            <p className="text-xs">No items selected</p>
                        </div>
                    ) : (
                        billItems.map((item) => (
                            <div key={item.id} className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 flex flex-col gap-2">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-md uppercase font-bold text-gray-800">{item.name}</p>
                                        <p className="text-[10px] pt-2 text-gray-500">Batch: ₹{item.batchNumber}</p>
                                    </div>
                                    <p className="text-sm font-bold text-gray-900">₹{item.sellingPrice}</p>
                                </div>

                                <div className="flex justify-between items-center bg-gray-50 rounded-md mt-5">
                                    <div className="flex items-center gap-3 bg-white rounded-lg border border-gray-200 px-1 py-2 shadow-sm">
                                        <button onClick={() => item.billQty > 1 ? updateQty(item.id, -1) : removeItem(item.id)} className="p-1 hover:text-red-500 transition-colors"><IconMinus /></button>
                                        <input 
                                            type="number" 
                                            value={item.billQty} 
                                            onChange={(e) => handleManualQty(item.id, e.target.value, item.quantity)}
                                            onBlur={() => handleBlurQty(item.id)}
                                            className="w-12 text-center text-xs font-bold focus:outline-none focus:bg-gray-100 rounded"
                                            min="1"
                                            max={item.quantity}
                                        />
                                        <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:text-blue-600 transition-colors"><IconPlus /></button>
                                    </div>
                                    <p className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">subtotal: ₹{(item.sellingPrice * item.billQty).toFixed(2)}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Summary Section */}
                <div className="p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
                    <div className="flex justify-between items-center mb-2">
                        <p className="text-md text-gray-500 font-medium">Total Items</p>
                        <p className="text-sm font-bold text-gray-800">{totalItems}</p>
                    </div>
                    <div className="flex justify-between items-center mb-4">
                        <p className="text-md text-gray-500 font-medium">Total MRP</p>
                        <p className="text-sm font-bold text-gray-800">₹{totalMRP.toFixed(2)}</p>
                    </div>
                    <div className="flex justify-between items-center mb-4">
                        <p className="text-md text-red-400 font-medium">Less: Misc / Discount</p>
                        <div className="flex items-center gap-1">
                            <span className="text-gray-400 text-sm">- ₹</span>
                            <input 
                                type="number" 
                                min="0"
                                value={miscCost}
                                onChange={(e) => setMiscCost(Number(e.target.value))}
                                className="w-20 text-right p-1 border-b border-gray-300 focus:border-blue-500 outline-none text-sm font-bold text-red-400 bg-transparent"
                                placeholder="0"
                            />
                        </div>
                    </div>

                    <div className="flex justify-between items-end mb-4 pt-3 border-t border-dashed border-gray-200">
                        <p className="text-lg font-bold text-gray-700">Estimated Total</p>
                        <p className="text-2xl font-bold text-[#3B82F6]">₹{estimatedTotal.toFixed(2)}</p>
                    </div>

                    <button
                        disabled={billItems.length === 0}
                        onClick={() =>
                            navigate("/billing", {
                                state: {
                                    invoiceNumber,
                                    billItems,
                                    totalItems,
                                    totalMRP,
                                    estimatedTotal,
                                    miscCost,
                                    // [UPDATED] Pass back the preserved customer data so it re-appears
                                    ...savedCustomerData
                                },
                            })
                        }
                        className="w-full bg-[#0D9488] text-white font-bold py-4 rounded-xl shadow-lg hover:opacity-80 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Proceed to Billing
                    </button>
                </div>
            </div>
        </div>
    );
}
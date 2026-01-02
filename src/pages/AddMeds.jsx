import { useState } from 'react';
import toast from 'react-hot-toast';

// --- Icons ---
const IconTrash = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
);
const IconChevronUp = ({ rotated }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
    className={`transition-transform duration-200 ${rotated ? 'rotate-180' : ''}`}
  >
    <path d="m18 15-6-6-6 6"/>
  </svg>
);
const IconX = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);
const IconPlus = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
);
const IconCalendar = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
);

const generateId = () => Date.now() + Math.floor(Math.random() * 1000);

export default function AddMeds() {
    const [batches, setBatches] = useState([
        {
            id: generateId(), 
            date: new Date().toISOString().split('T')[0],
            company: "",      // ✅ New Field
            overallPrice: "", // ✅ New Field
            collapsed: false,
            items: [
                { id: generateId() + 1, name: "", batchNo: "", rack: "", qty: 0, mrp: 0, buyingPrice: 0, expiry: "" } // ✅ Added buyingPrice
            ]
        }
    ]);

    // --- Actions ---

    const addBatch = () => {
        setBatches([
            ...batches,
            {
                id: generateId(),
                date: new Date().toISOString().split('T')[0],
                company: "",
                overallPrice: "",
                collapsed: false,
                items: [
                    { id: generateId() + 1, name: "", batchNo: "", rack: "", qty: "", mrp: "", buyingPrice: "", expiry: "" }
                ]
            }
        ]);
    };

    const removeBatch = (batchId) => {
        setBatches(batches.filter(b => b.id !== batchId));
    };

    const toggleCollapse = (batchId) => {
        setBatches(batches.map(b => 
            b.id === batchId ? { ...b, collapsed: !b.collapsed } : b
        ));
    };

    const updateBatchField = (batchId, field, value) => {
        setBatches(batches.map(b => 
            b.id === batchId ? { ...b, [field]: value } : b
        ));
    };

    const addMedicine = (batchId) => {
        setBatches(batches.map(b => {
            if (b.id === batchId) {
                return {
                    ...b,
                    items: [
                        ...b.items,
                        { id: generateId(), name: "", batchNo: "", rack: "", qty: "", mrp: "", buyingPrice: "", expiry: "" }
                    ]
                };
            }
            return b;
        }));
    };

    const removeMedicine = (batchId, itemId) => {
        setBatches(batches.map(b => {
            if (b.id === batchId) {
                return {
                    ...b,
                    items: b.items.filter(i => i.id !== itemId)
                };
            }
            return b;
        }));
    };

    const updateMedicine = (batchId, itemId, field, value) => {
        setBatches(batches.map(b => {
            if (b.id === batchId) {
                const updatedItems = b.items.map(i => {
                    if (i.id === itemId) {
                        return { ...i, [field]: value };
                    }
                    return i;
                });
                return { ...b, items: updatedItems };
            }
            return b;
        }));
    };

    const handleSave = async () => {
        // 1. Validation
        const hasEmptyFields = batches.some(b => 
            !b.company || // Check company name
            b.items.some(i => !i.name || !i.batchNo || !i.qty || !i.mrp || !i.expiry || !i.rack)
        );

        if (hasEmptyFields) {
            toast.error("Please fill in Company Name and all Medicine fields.");
            return;
        }

        // 2. Prepare Payload
        const payload = batches.map(batch => ({
            batchDate: batch.date,
            company: batch.company,             // ✅ Pass Company
            overallPrice: batch.overallPrice,   // ✅ Pass Overall Price
            medicines: batch.items.map(item => ({
                name: item.name,
                batchNumber: item.batchNo,
                rack: item.rack,
                expiryDate: item.expiry,
                quantity: Number(item.qty),
                mrp: Number(item.mrp),
                buyingRate: Number(item.buyingPrice) // ✅ Pass Buying Price
            }))
        }));

        const toastId = toast.loading("Saving batches...");

        try {
            if (window.api && window.api.saveBatches) {
                const result = await window.api.saveBatches(payload);
                
                if (result.success) {
                    toast.success(`Successfully saved ${result.count} batches!`, { id: toastId });
                    
                    // Reset
                    setBatches([{
                        id: generateId(), 
                        date: new Date().toISOString().split('T')[0],
                        company: "",
                        overallPrice: "",
                        collapsed: false,
                        items: [
                            { id: generateId() + 1, name: "", batchNo: "", rack: "", qty: "", mrp: "", buyingPrice: "", expiry: "" }
                        ]
                    }]);
                } else {
                    toast.error(result.error, { id: toastId });
                }
            } else {
                console.log("Payload:", payload);
                toast.success("Mock Save Successful", { id: toastId });
            }
        } catch (err) {
            console.error(err);
            toast.error("Failed to connect to backend.", { id: toastId });
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto min-h-screen">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Add Medicine - Batch Entry</h1>
                    <p className="text-gray-500 mt-1">Create batches containing multiple medicines</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors shadow-sm">
                        Cancel
                    </button>
                    <button 
                        onClick={handleSave}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2"
                    >
                        <IconPlus /> Save All Batches
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {batches.map((batch) => (
                    <div key={batch.id} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                        
                        <div className="flex justify-between items-center p-4 bg-gray-50/50 border-b border-gray-100">
                            <div className="flex items-center gap-4 flex-1">
                                {/* ✅ Company Name Input */}
                                <input 
                                    type="text"
                                    placeholder="Company Name / Distributor"
                                    value={batch.company}
                                    onChange={(e) => updateBatchField(batch.id, 'company', e.target.value)}
                                    className="bg-white border border-gray-300 text-gray-900 font-bold px-3 py-1.5 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 placeholder-gray-400"
                                />

                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <span className="text-gray-400">|</span>
                                    <span>Date:</span>
                                    <div className="relative">
                                        <input 
                                            type="date" 
                                            value={batch.date}
                                            onChange={(e) => updateBatchField(batch.id, 'date', e.target.value)}
                                            className="pl-8 pr-2 py-1 border border-gray-300 rounded text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        />
                                        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                                           <IconCalendar />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-4">
                                {/* ✅ Overall Price Input */}
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">Total: ₹</span>
                                    <input 
                                        type="number"
                                        placeholder="0.00"
                                        value={batch.overallPrice}
                                        onChange={(e) => updateBatchField(batch.id, 'overallPrice', e.target.value)}
                                        className="pl-16 pr-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-900 font-bold w-40 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    />
                                </div>

                                <button 
                                    onClick={() => removeBatch(batch.id)}
                                    className="flex items-center gap-1.5 text-gray-400 hover:text-red-500 text-sm transition-colors"
                                >
                                    <IconTrash />
                                </button>
                                <button 
                                    onClick={() => toggleCollapse(batch.id)}
                                    className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 text-sm transition-colors"
                                >
                                    <IconChevronUp rotated={batch.collapsed} />
                                </button>
                            </div>
                        </div>

                        {!batch.collapsed && (
                            <div className="p-4">
                                {/* Grid Header */}
                                <div className="grid grid-cols-12 gap-3 mb-2 px-1">
                                    <div className="col-span-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Medicine Name</div>
                                    <div className="col-span-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Batch No.</div>
                                    <div className="col-span-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Rack</div>
                                    <div className="col-span-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Qty</div>
                                    <div className="col-span-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">MRP</div>
                                    <div className="col-span-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Buying Rate</div> {/* ✅ New Header */}
                                    <div className="col-span-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Expiry</div>
                                </div>

                                <div className="space-y-3">
                                    {batch.items.map((item) => (
                                        <div key={item.id} className="grid grid-cols-12 gap-3 items-center group">
                                            {/* Name */}
                                            <div className="col-span-3">
                                                <input 
                                                    type="text" 
                                                    placeholder="Search medicine..."
                                                    value={item.name}
                                                    onChange={(e) => updateMedicine(batch.id, item.id, 'name', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                                />
                                            </div>

                                            {/* Batch Number */}
                                            <div className="col-span-2">
                                                <input 
                                                    type="text" 
                                                    placeholder="B400I"
                                                    value={item.batchNo}
                                                    onChange={(e) => updateMedicine(batch.id, item.id, 'batchNo', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all uppercase"
                                                />
                                            </div>
                                            
                                            {/* Rack */}
                                            <div className="col-span-1">
                                                <input 
                                                    type="text" 
                                                    value={item.rack}
                                                    onChange={(e) => updateMedicine(batch.id, item.id, 'rack', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 text-center focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                                />
                                            </div>

                                            {/* Qty */}
                                            <div className="col-span-1">
                                                 <input 
                                                    type="number" 
                                                    value={item.qty}
                                                    onChange={(e) => updateMedicine(batch.id, item.id, 'qty', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                                />
                                            </div>

                                            {/* MRP */}
                                            <div className="col-span-1 relative">
                                                <input 
                                                    type="number" 
                                                    value={item.mrp}
                                                    onChange={(e) => updateMedicine(batch.id, item.id, 'mrp', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                                    placeholder="MRP"
                                                />
                                            </div>

                                            {/* ✅ Buying Rate (New Input) */}
                                            <div className="col-span-2 relative">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                                <input 
                                                    type="number" 
                                                    value={item.buyingPrice}
                                                    onChange={(e) => updateMedicine(batch.id, item.id, 'buyingPrice', e.target.value)}
                                                    className="w-full pl-6 pr-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                                    placeholder="Rate"
                                                />
                                            </div>

                                            {/* Expiry & Delete */}
                                            <div className="col-span-2 flex items-center gap-2">
                                                <input 
                                                    type="date" 
                                                    value={item.expiry}
                                                    onChange={(e) => updateMedicine(batch.id, item.id, 'expiry', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                                />
                                                <button 
                                                    onClick={() => removeMedicine(batch.id, item.id)}
                                                    className="text-gray-300 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50 opacity-0 group-hover:opacity-100"
                                                >
                                                    <IconX />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <button 
                                    onClick={() => addMedicine(batch.id)}
                                    className="mt-4 flex items-center gap-2 text-sm text-blue-600 font-semibold hover:text-blue-700 transition-colors px-1 py-1 rounded hover:bg-blue-50 w-fit"
                                >
                                    <IconPlus />
                                    Add Medicine to Group
                                </button>
                            </div>
                        )}
                    </div>
                ))}

                <div 
                    onClick={addBatch}
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group"
                >
                    <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <IconPlus />
                    </div>
                    <h3 className="text-gray-900 font-semibold text-lg">Create New Batch Entry</h3>
                    <p className="text-gray-500 text-sm mt-1">Start a new group for another set of medicines</p>
                </div>
            </div>
        </div>
    )
}
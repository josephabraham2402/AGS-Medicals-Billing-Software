import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

// Icons
const IconChevronLeft = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>;
const IconChevronRight = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>;

export default function Inventory() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    
    // Context Menu & Edit State
    const [contextMenu, setContextMenu] = useState({ visible: false, x:0, y: 0, item: null });
    const [showEditModal, setShowEditModal] = useState(false);
    const [editFormData, setEditFormData] = useState({});
    
    // 1. URL Search Params Hook (Listens to Navbar)
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get("search")?.toLowerCase() || "";

    // ✅ SORT STATE
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [prevSearch, setPrevSearch] = useState(searchQuery);
    const itemsPerPage = 8;

    // Reset Page if Search Changes
    if (searchQuery !== prevSearch) {
        setPrevSearch(searchQuery);
        setCurrentPage(1);
    }

    // --- HELPER: Fetch Data (No State Updates) ---
    const fetchMedicinesData = async () => {
        if (window.api && window.api.getMedicines) {
            return await window.api.getMedicines();
        }
        return { success: false, error: "API not found" };
    };

    // --- ACTION: Reload Data (For Edit/Refresh) ---
    const reloadInventory = async () => {
        setLoading(true);
        const response = await fetchMedicinesData();
        if (response.success) {
            setData(response.data);
        }
        setLoading(false);
    };

    useEffect(() => {
        // --- INITIAL LOAD ---
        const initLoad = async () => {
            const response = await fetchMedicinesData();
            if (response.success) {
                setData(response.data);
            }
            setLoading(false);
        };
        initLoad();

        // Close context menu on global click
        const handleClick = () => setContextMenu(prev => ({ ...prev, visible: false }));
        window.addEventListener("click", handleClick);
        return () => window.removeEventListener("click", handleClick);
    }, []);

    // 2. FILTER DATA (Based on Navbar Search)
    const filteredData = data.filter((item) => {
        if (!searchQuery) return true;
        // ✅ UPDATED: Include Company Name (Distributor) in search
        return (
            item.name.toLowerCase().includes(searchQuery) ||
            item.batchNumber.toLowerCase().includes(searchQuery) ||
            item.rack.toLowerCase().includes(searchQuery) ||
            (item.batch?.distributor || "").toLowerCase().includes(searchQuery)
        );
    });

    // ✅ 3. SORT DATA
    const sortedData = [...filteredData].sort((a, b) => {
        if (!sortConfig.key) return 0;

        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        // Special handling for Company (Nested in batch)
        if (sortConfig.key === 'company') {
            aValue = a.batch?.distributor || '';
            bValue = b.batch?.distributor || '';
        }

        // Special handling for Dates
        if (sortConfig.key === 'addedDate') {
            aValue = new Date(a.addedDate || 0);
            bValue = new Date(b.addedDate || 0);
        }

        // Ensure strings are compared case-insensitively
        if (typeof aValue === 'string') {
            aValue = aValue.toLowerCase();
            bValue = bValue.toLowerCase();
        }

        if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });

    // 4. PAGINATION CALCULATIONS (Use sortedData now)
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = sortedData.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(sortedData.length / itemsPerPage);

    const handlePrevious = () => { if (currentPage > 1) setCurrentPage(prev => prev - 1); };
    const handleNext = () => { if (currentPage < totalPages) setCurrentPage(prev => prev + 1); };

    // --- SORT HANDLER ---
    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // Helper to render sort arrow
    const SortArrow = ({ columnKey }) => {
        if (sortConfig.key !== columnKey) return <span className="text-gray-300 ml-1 text-[10px] opacity-0 group-hover:opacity-50">⇅</span>;
        return (
            <span className="ml-1 text-[#3B82F6] text-xs">
                {sortConfig.direction === 'asc' ? '↑' : '↓'}
            </span>
        );
    };

    // --- CONTEXT MENU HANDLERS ---
    const handleContextMenu = (e, item) => {
        e.preventDefault();
        setContextMenu({
            visible: true,
            x: e.pageX,
            y: e.pageY,
            item: item
        });
    };

    const handleEditClick = (e) => {
        e.stopPropagation(); 
        if (contextMenu.item) {
            setEditFormData({
                ...contextMenu.item,
                expiryDate: contextMenu.item.expiryDate ? new Date(contextMenu.item.expiryDate).toISOString().split('T')[0] : ''
            });
            setShowEditModal(true);
            setContextMenu(prev => ({ ...prev, visible: false }));
        }
    };

    const handleAddToBillClick = (e) => {
        e.stopPropagation();
        
        if (contextMenu.item && contextMenu.item.quantity <= 0) {
            alert("Cannot add to bill: Stock is 0.");
            return;
        }
        
        navigate('/bill-process', { state: { addToBillItem: contextMenu.item } });
        setContextMenu(prev => ({ ...prev, visible: false }));
    };

    // --- EDIT MODAL HANDLERS ---
    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        if (window.api && window.api.updateMedicine) {
            const response = await window.api.updateMedicine(editFormData);
            if (response.success) {
                setShowEditModal(false);
                await reloadInventory();
            } else {
                alert("Failed to update: " + response.error);
            }
        }
    };

    return (
        <div className="px-8 pt-8 pb-10 min-h-screen bg-[#F3F4F6] relative">
            {/* Header */}
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
                    <p className="text-gray-500 mt-1">View and track stock across all batches</p>
                </div>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden flex flex-col min-h-[600px]">
                <div className="flex-grow overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[1200px]">
                        <thead className="bg-[#E2EEFE] border-b border-gray-100">
                            <tr>
                                <th className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center w-12">S.No</th>
                                <th className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-16">ID</th>
                                
                                <th 
                                    className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-blue-600 group select-none"
                                    onClick={() => requestSort('name')}
                                >
                                    Name
                                </th>
                                
                                <th 
                                    className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-blue-600 group select-none"
                                    onClick={() => requestSort('company')}
                                >
                                    Company
                                </th>

                                <th 
                                    className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center cursor-pointer hover:text-blue-600 group select-none"
                                    onClick={() => requestSort('quantity')}
                                >
                                    Qty
                                </th>

                                <th 
                                    className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-blue-600 group select-none"
                                    onClick={() => requestSort('addedDate')}
                                >
                                    Date Added
                                </th>

                                <th className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Rack</th>
                                <th className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Batch</th>
                                <th className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Expiry</th>

                                <th 
                                    className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right cursor-pointer hover:text-blue-600 group select-none"
                                    onClick={() => requestSort('mrp')}
                                >
                                    MRP 
                                </th>

                                <th 
                                    className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right cursor-pointer hover:text-blue-600 group select-none"
                                    onClick={() => requestSort('buyingRate')}
                                >
                                    Buying Price
                                </th>

                                <th 
                                    className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right cursor-pointer hover:text-blue-600 group select-none"
                                    onClick={() => requestSort('sellingPrice')}
                                >
                                    Amount (SP)
                                </th>
                                
                                <th className="py-4 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="13" className="text-center py-8 text-gray-500">Loading...</td></tr>
                            ) : sortedData.length === 0 ? (
                                <tr><td colSpan="13" className="text-center py-8 text-gray-500">No matches found for "{searchQuery}".</td></tr>
                            ) : (
                                currentItems.map((item, index) => (
                                    <tr 
                                        key={item.id} 
                                        onContextMenu={(e) => handleContextMenu(e, item)}
                                        className="hover:bg-gray-50 transition-colors duration-150 cursor-context-menu"
                                    >
                                        <td className="py-4 px-4 text-sm text-gray-500 text-center">
                                            {indexOfFirstItem + index + 1}
                                        </td>
                                        
                                        <td className="py-4 px-4 text-sm text-gray-400 font-mono">#{item.id}</td>

                                        <td className="py-4 px-4 text-sm font-semibold text-gray-900">{item.name}</td>

                                        <td className="py-4 px-4 text-sm text-gray-600">
                                            {item.batch?.distributor || "-"}
                                        </td>
                                        
                                        <td className={`py-4 px-4 text-sm font-bold text-center ${item.quantity < 10 ? 'text-red-500' : 'text-gray-700'}`}>
                                            {item.quantity}
                                        </td>

                                        <td className="py-4 px-4 text-sm text-gray-600">
                                            {item.addedDate ? new Date(item.addedDate).toLocaleDateString('en-GB') : '-'}
                                        </td>

                                        <td className="py-4 px-4 text-sm text-gray-600 text-center">{item.rack}</td>

                                        <td className="py-4 px-4 text-sm text-[#0D9488] font-mono font-medium">{item.batchNumber}</td>

                                        <td className="py-4 px-4 text-sm text-gray-600">
                                            {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString('en-GB') : "N/A"}
                                        </td>

                                        <td className="py-4 px-4 text-sm text-gray-500 text-right">₹{item.mrp?.toFixed(2)}</td>

                                        <td className="py-4 px-4 text-sm text-gray-500 text-right">
                                            ₹{item.buyingRate?.toFixed(2)}
                                        </td>

                                        <td className="py-4 px-4 text-sm font-semibold text-gray-900 text-right">
                                            ₹{item.sellingPrice?.toFixed(2)}
                                        </td>
                                        
                                        <td className="py-4 px-4 text-center">
                                            {item.quantity === 0 ? (
                                                <span className="inline-block px-2 py-1 text-xs font-semibold text-red-600 bg-red-100 rounded-full border border-red-200">Out</span>
                                            ) : item.quantity < 10 ? (
                                                <span className="inline-block px-2 py-1 text-xs font-semibold text-amber-600 bg-amber-100 rounded-full border border-amber-200">Low</span>
                                            ) : (
                                                <span className="inline-block px-2 py-1 text-xs font-semibold text-green-600 bg-green-100 rounded-full border border-green-200">OK</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                            
                            {!loading && currentItems.length < itemsPerPage && sortedData.length > 0 && (
                                Array.from({ length: itemsPerPage - currentItems.length }).map((_, idx) => (
                                    <tr key={`empty-${idx}`} className="h-[61px]">
                                        <td colSpan="13">&nbsp;</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                {!loading && sortedData.length > 0 && (
                    <div className="flex justify-between items-center px-6 py-4 bg-gray-50 border-t border-gray-100 mt-auto">
                        <span className="text-sm text-gray-500">
                            Showing <span className="font-medium text-gray-900">{indexOfFirstItem + 1}</span> to <span className="font-medium text-gray-900">{Math.min(indexOfLastItem, sortedData.length)}</span> of <span className="font-medium text-gray-900">{sortedData.length}</span> results
                        </span>
                        
                        <div className="flex items-center gap-2">
                            <button onClick={handlePrevious} disabled={currentPage === 1} className={`p-2 rounded-lg border transition-colors ${currentPage === 1 ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:text-blue-600"}`}><IconChevronLeft /></button>
                            <span className="text-sm font-medium text-gray-700 px-2">Page {currentPage} of {totalPages}</span>
                            <button onClick={handleNext} disabled={currentPage === totalPages} className={`p-2 rounded-lg border transition-colors ${currentPage === totalPages ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:text-blue-600"}`}><IconChevronRight /></button>
                        </div>
                    </div>
                )}
            </div>

            {/* Custom Context Menu */}
            {contextMenu.visible && (
                <div 
                    className="absolute bg-white shadow-xl rounded-lg border border-gray-200 py-1 z-50 min-w-[150px]"
                    style={{ top: contextMenu.y-50, left: contextMenu.x }}
                >
                    <button 
                        onClick={handleEditClick}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2"
                    >
                        ✏️ Edit
                    </button>
                    <button 
                        onClick={handleAddToBillClick}
                        disabled={contextMenu.item?.quantity <= 0}
                        className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 ${
                            contextMenu.item?.quantity <= 0
                                ? "text-gray-400 cursor-not-allowed" // Disabled Style
                                : "text-gray-700 hover:bg-blue-50 hover:text-blue-600" // Normal Style
                        }`}
                    >
                        🧾 Add to Bill
                    </button>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="bg-[#E2EEFE] px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-gray-800">Edit Medicine</h2>
                            <button onClick={() => setShowEditModal(false)} className="text-gray-500 hover:text-gray-700 text-xl">&times;</button>
                        </div>
                        
                        <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Name</label>
                                    <input type="text" name="name" value={editFormData.name || ''} onChange={handleEditChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Rack</label>
                                    <input type="text" name="rack" value={editFormData.rack || ''} onChange={handleEditChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Batch No</label>
                                    <input type="text" name="batchNumber" value={editFormData.batchNumber || ''} onChange={handleEditChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Expiry Date</label>
                                    <input type="date" name="expiryDate" value={editFormData.expiryDate || ''} onChange={handleEditChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Qty</label>
                                    <input type="number" name="quantity" value={editFormData.quantity || 0} onChange={handleEditChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">MRP</label>
                                    <input type="number" step="0.01" name="mrp" value={editFormData.mrp || 0} onChange={handleEditChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">SP</label>
                                    <input type="number" step="0.01" name="sellingPrice" value={editFormData.sellingPrice || 0} onChange={handleEditChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
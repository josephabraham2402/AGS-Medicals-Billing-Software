import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function RecentInvoice({ invoices = [] }) {
  const navigate = useNavigate();

  // Handle re-printing by navigating to Billing page with data
  const handlePrint = (invoice) => {
    // Safety check for items
    const items = invoice.items || [];
    
    const billItems = items.map(item => ({
      id: item.medicineId,
      name: item.medicine?.name || "Unknown",
      batchNumber: item.medicine?.batchNumber || "-",
      expiry: item.medicine?.expiryDate ? new Date(item.medicine.expiryDate).toLocaleDateString("en-IN", { month: "2-digit", year: "2-digit" }) : "-",
      rack: item.medicine?.rack || "-",
      mrp: item.medicine?.mrp || 0,
      sellingPrice: item.price,
      billQty: item.quantity
    }));

    navigate('/billing', {
      state: {
        invoiceNumber: `INV-${invoice.id}`,
        customerName: invoice.customerName,
        customerPhone: invoice.customerPhone,
        doctorName: invoice.doctorName,
        billItems: billItems,
        isReprint: true,
        autoPrint: true
      }
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-900">Recent Invoices</h3>
        </div>
        
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="bg-[#F9FAFB] text-gray-500 font-medium">
                    <tr>
                        <th className="px-5 py-3">INVOICE ID</th>
                        <th className="px-5 py-3">CUSTOMER NAME</th>
                        <th className="px-5 py-3">DATE & TIME</th>
                        <th className="px-5 py-3 text-center">ITEMS</th>
                        <th className="px-5 py-3">TOTAL AMOUNT</th>
                        <th className="px-5 py-3 text-center">STATUS</th>
                        <th className="px-5 py-3 text-center">ACTION</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {invoices.length === 0 ? (
                        <tr>
                            <td colSpan="7" className="px-5 py-8 text-center text-gray-400">
                                No recent invoices found.
                            </td>
                        </tr>
                    ) : (
                        invoices.map((inv) => (
                            <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-5 py-4 font-bold text-[#15988C]">#INV-{inv.id}</td>
                                <td className="px-5 py-4 font-medium text-gray-800">
                                    {inv.customerName || "Walk-in Customer"}
                                </td>
                                <td className="px-5 py-4 text-gray-500">
                                    {new Date(inv.createdAt).toLocaleString('en-IN', {
                                        day: 'numeric', month: 'short', year: 'numeric',
                                        hour: 'numeric', minute: 'numeric', hour12: true
                                    })}
                                </td>
                                
                                {/* UPDATED: Display Total Count Only */}
                                <td className="px-5 py-4 text-gray-600 font-bold text-center" 
                                    title={inv.items?.map(i => i.medicine?.name).join(", ")}>
                                    {inv.items?.length || 0}
                                </td>

                                <td className="px-5 py-4 font-bold text-gray-800">
                                    ₹{inv.finalAmount.toFixed(2)}
                                </td>
                                <td className="px-5 py-4 text-center">
                                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                        Paid
                                    </span>
                                </td>
                                <td className="px-5 py-4 text-center">
                                    <button 
                                        onClick={() => handlePrint(inv)}
                                        className="inline-flex items-center justify-center p-2 bg-gray-400 hover:bg-gray-700 rounded-lg transition-colors shadow-sm"
                                        title="Print Invoice"
                                    >
                                        <img src="images/printer.png" alt="Print" className="w-4 h-4 brightness-0 invert" />
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
}
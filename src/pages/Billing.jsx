import { useLocation, useNavigate } from "react-router-dom"; // Added useNavigate
import { useEffect, useState, useRef } from "react";
import toast from 'react-hot-toast'; // Added for notifications

export default function Billing() {
    const location = useLocation();
    const navigate = useNavigate();
    const data = location.state || {};

    const hasPrinted = useRef(false);

    const isReprint = data.isReprint || false;
    const shouldAutoPrint = data.autoPrint || false;

    // 1. State for Company Details
    const [company, setCompany] = useState({
        company_name: "AGS Medical",
        address: "123 Health Avenue",
        city: "New Delhi",
        zip: "110001",
        phone: "+91 98765 43210",
        email: "billing@agsmedical.com",
        gstin: "07AAXCS1234A1Z5",
        drug_license: "DL-2023-RX-99"
    });

    // 2. State for Typable Fields [NEW]
    // Initialize patient from passed state if available
    const [doctorName, setDoctorName] = useState(data.doctorName || "");
    const [patientName, setPatientName] = useState(data.customerName || "");
    const [loading, setLoading] = useState(false);

    // 3. Fetch Real Settings on Mount
    useEffect(() => {
        const fetchSettings = async () => {
            if (window.api && window.api.getSettings) {
                const response = await window.api.getSettings();
                if (response.success && response.data && Object.keys(response.data).length > 0) {
                    setCompany(response.data);
                }
            }
        };
        fetchSettings();
        if (shouldAutoPrint && !hasPrinted.current) {
            hasPrinted.current = true;
            // Small delay to ensure DOM is fully ready
            setTimeout(() => {
                handlePrint();
            }, 800);
        }
    }, []);

    
    const {
        invoiceNumber = "INV-" + Date.now().toString().slice(-6), // Generate generic ID if missing
        billItems = [],
        miscCost = 0
    } = data;

    const totalMRP = billItems.reduce(
        (sum, item) => sum + item.mrp * item.billQty,
        0
    );

    const netPayable = billItems.reduce(
        (sum, item) => sum + item.sellingPrice * item.billQty,
        0
    )-miscCost;

    const discount = totalMRP - netPayable;


    const saveBillToDb = async () => {
        if (isReprint) return true;
        if (billItems.length === 0) {
            toast.error("No items in the bill!");
            return false;
        }

        setLoading(true);
        const toastId = toast.loading("Saving Invoice...");

        const invoiceData = {
            customerName: patientName,
            customerPhone: data.customerPhone || "",
            doctorName: doctorName,
            totalAmount: totalMRP,
            finalAmount: netPayable,
            items: billItems
        };

        try {
            const response = await window.api.createInvoice(invoiceData);

            if (response.success) {
                toast.success("Bill Saved Successfully!", { id: toastId });
                return true;
            } else {
                toast.error("Failed to save: " + response.error, { id: toastId });
                return false;
            }
        } catch (error) {
            console.error(error);
            toast.error("An error occurred", { id: toastId });
            return false;
        } finally {
            setLoading(false);
        }
    };
    const handleCancel = () => {
        if (isReprint) {
            // If viewing history, go back to Dashboard
            navigate('/');
        } else {
            // If creating new bill, go back to Process to edit
            navigate('/bill-process', { 
                state: { 
                    ...data,
                    customerName: patientName, 
                    doctorName: doctorName 
                } 
            });
        }
    };
    const handlePrint = async () => {
        // 1. Trigger Silent Print (No Dialog will appear)
        if (window.api && window.api.printSilent) {
            const toastId = toast.loading("Printing...");
            
            const printResult = await window.api.printSilent();
            
            if (!printResult.success) {
                toast.error("Printing failed! Check printer connection.", { id: toastId });
                return; // Stop if print fails
            }
            toast.dismiss(toastId);
        } else {
            // Fallback if not running in Electron
            const toastId = toast.loading("Preparing print...");
            setTimeout(() => {
                toast.dismiss(toastId);
                window.print();
            }, 500);
        }

        // 2. Save the Bill
        const saveSuccess = await saveBillToDb();

        // 3. Navigate to Inventory immediately
        if (saveSuccess && !isReprint) {
            navigate('/inventory');
        }
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">

            {/* HEADER CARD */}
            <div className="bg-white rounded-xl shadow-md mb-6 grid grid-cols-2 print:mb-6">
                {/* LEFT - DYNAMIC COMPANY INFO */}
                <div className="p-6 border-r border-gray-300">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                            <span className="text-teal-600 font-bold">+</span>
                        </div>
                        <h2 className="text-3xl font-bold uppercase text-gray-800">
                            {company.company_name || "AGS Medical"}
                        </h2>
                    </div>

                    <div className="text-sm text-gray-600 space-y-1">
                        <p className="text-gray-700 text-md font-semibold">{company.address}</p>
                        <p>
                            {company.city}
                            {company.zip ? `, ${company.zip}` : ""}
                        </p>
                        {company.phone && <p className="flex items-center"> <img className="h-3.5 pr-2" src="images/call.png" alt="" /> {company.phone}</p>}
                        {company.email && <p className="flex items-center"> <img className="h-4 pr-2" src="images/mail.png" alt="" /> {company.email}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                        <div>
                            <p className="text-gray-400 text-md font-bold">GSTIN</p>
                            <p className="text-gray-400 font-medium">{company.gstin || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-md font-bold">LICENCE</p>
                            <p className="text-gray-400 font-medium">{company.drug_license || "N/A"}</p>
                        </div>
                    </div>
                </div>

                {/* RIGHT - INVOICE DETAILS */}
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-2xl font-bold text-gray-800">Sale Bill</h3>
                            <p className="text-sm text-gray-400">Original Copy</p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                            Paid
                        </span>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-gray-400">BILL NO</p>
                            <p className="font-mono text-xl font-bold">{invoiceNumber}</p>
                        </div>
                        <div>
                            <p className="text-gray-400 pb-2">DATE & TIME</p>
                            <p className="font-medium border border-gray-200 w-fit px-5 py-2 rounded-lg shadow-sm">
                                {new Date().toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'numeric',
                                    year: 'numeric',
                                    hour: 'numeric',
                                    minute: 'numeric',
                                    hour12: true
                                })}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* DOCTOR / PATIENT - [MODIFIED SECTION] */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-6 grid grid-cols-2 gap-6 print:mb-6 print:gap-6">
                <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Doctor Name</p>
                    <input
                        type="text"
                        value={doctorName}
                        onChange={(e) => setDoctorName(e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                        placeholder="Enter Doctor Name"
                    />
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Patient Name</p>
                    <input
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                        placeholder="Enter Patient Name"
                    />
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-[#F9FAFB] text-gray-500">
                        <tr className="shadow-sm">
                            <th className="px-4 py-3 text-left">MED NAME</th>
                            <th>QTY</th>
                            <th>RACK</th>
                            <th>BATCH</th>
                            <th>EXPIRY</th>
                            <th>MRP</th>
                            <th>RATE</th>
                            <th>DISC</th>
                            <th className="text-right px-4">AMOUNT</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-300">
                        {billItems.map((item, i) => (
                            <tr key={i}>
                                <td className="px-4 py-3 font-medium uppercase">{item.name}</td>
                                <td className="text-center">{item.billQty}</td>
                                <td className="text-center">{item.rack || "-"}</td>
                                <td className="text-center">{item.batchNumber}</td>
                                <td className="text-center">
                                    {item.expiry
                                        ? item.expiry
                                        : item.expiryDate instanceof Date
                                            ? item.expiryDate.toLocaleDateString("en-IN", {
                                                month: "2-digit",
                                                year: "2-digit",
                                            })
                                            : "-"}
                                </td>
                                <td className="text-center font-semibold text-gray-600">{item.mrp}</td>
                                <td className="text-center font-semibold text-gray-600">{item.sellingPrice}</td>
                                <td className="text-center font-semibold text-gray-600">{(item.mrp - item.sellingPrice).toFixed(2) || 0}</td>
                                <td className="text-right px-4 font-bold text-gray-600">
                                    ₹{(item.billQty * item.sellingPrice).toFixed(2)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* SUMMARY */}
                <div className="grid grid-cols-2 gap-6 p-6">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-green-700 font-bold">Great Savings!</p>
                        <p className="text-green-800 text-lg font-semibold">
                            You saved ₹{discount.toFixed(2)} on this bill.
                        </p>
                    </div>

                    <div className="text-sm space-y-2">
                        <div className="flex justify-between">
                            <span className="font-semibold text-gray-600">Total MRP:</span>
                            <span className="font-bold text-gray-600">₹{totalMRP.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between pb-2">
                            <span className="font-semibold text-gray-600">Total Discount:</span>
                            <span className="font-bold text-gray-600">- ₹{discount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold pt-3 border-t border-gray-300">
                            <span>Net Payable:</span>
                            <span className="text-teal-600">₹{netPayable.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* ACTIONS */}
                <div className="flex justify-end gap-4 p-6 border-t border-gray-300 no-print">
                    <button
                        onClick={handleCancel}
                        className="px-5 font-semibold flex items-center py-2 border border-gray-300 shadow-sm rounded-md text-sm hover:bg-gray-50 cursor-pointer text-gray-700"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handlePrint}
                        disabled={loading}
                        className={`px-5 py-2 flex items-center bg-teal-600 text-white rounded-md text-sm font-medium hover:bg-teal-700 transition-colors cursor-pointer ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        <img className="h-4.5 pr-2" src="images/printer.png" alt="" />
                        Print
                    </button>
                </div>
            </div>
        </div>
    );
}
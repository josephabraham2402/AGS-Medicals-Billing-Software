import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from 'react-hot-toast';

export default function Setting() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    
    // State matches your schema exactly now
    const [formData, setFormData] = useState({
        company_name: "",
        display_name: "",
        website: "",
        gstin: "",
        drug_license: "",
        pan: "",
        fssai: "",
        email: "",
        phone: "",
        address: "",
        address2: "",
        city: "",
        state: "",
        zip: "",
        country: "",
    });

    // 1. FETCH DATA ON MOUNT
    useEffect(() => {
    const fetchSettings = async () => {
        const response = await window.api.getSettings(); // ✅ Use Electron API
        if (response.success && response.data) {
             setFormData(prev => ({ ...prev, ...response.data }));
        }
    };
    fetchSettings();
}, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    // 2. SAVE DATA
    const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const loadingToast = toast.loading("Saving settings...");

    try {
        const response = await window.api.saveSettings(formData); // ✅ Use Electron API
        
        toast.dismiss(loadingToast);
        if (response.success) {
            toast.success("Settings saved successfully!");
        } else {
            toast.error("Failed to save: " + response.error);
        }
    // eslint-disable-next-line no-unused-vars
    } catch (error) {
        toast.dismiss(loadingToast);
        toast.error("An error occurred.");
    } finally {
        setLoading(false);
    }
};

    return (
        <main className="flex-grow container mx-auto px-6 py-6 max-w-5xl">

            <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
                    Company Settings
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">
                    Manage your pharmacy details, billing address, and statutory information.
                </p>
            </div>

            <form
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                onSubmit={handleSubmit}
            >
                {/* LEFT COLUMN */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-surface-dark p-8 rounded-lg shadow-sm">
                        <h3 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">
                            Basic Information
                        </h3>

                        <div className="space-y-4">
                            <InputBlock
                                label="Company Name"
                                name="company_name"
                                value={formData.company_name}
                                onChange={handleChange}
                            />

                            <InputBlock
                                label="Display Name (Billing)"
                                name="display_name"
                                value={formData.display_name}
                                onChange={handleChange}
                            />

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    Website
                                </label>
                                <div className="flex rounded-md shadow-sm">
                                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-gray-500 text-sm">
                                        http://
                                    </span>
                                    <input
                                        name="website"
                                        value={formData.website}
                                        onChange={handleChange}
                                        className="w-full py-1.5 pl-2 bg-white text-slate-900 shadow-xs
                                        border border-gray-300
                                        focus:border-gray-300
                                        focus:ring-1 focus:ring-gray-300
                                        outline-none
                                        rounded-r-lg rounded-l-none"
                                    />

                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-surface-dark p-6 rounded-lg shadow-sm">
                        <h3 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">
                            Statutory Information
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputBlock label="GSTIN Number" name="gstin" value={formData.gstin} onChange={handleChange} />
                            <InputBlock label="Drug License Number" name="drug_license" value={formData.drug_license} onChange={handleChange} />
                            <InputBlock label="PAN Number" name="pan" value={formData.pan} onChange={handleChange} />
                            <InputBlock label="FSSAI License (Optional)" name="fssai" value={formData.fssai} onChange={handleChange} />
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-surface-dark p-6 rounded-lg shadow-sm">
                        <h3 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">
                            Contact & Address Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputBlock label="Official Email" name="email" value={formData.email} onChange={handleChange} />
                            <InputBlock label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} />

                            <div className="md:col-span-2">
                                <InputBlock label="Address Line 1" name="address" value={formData.address} onChange={handleChange} />
                            </div>

                            <div className="md:col-span-2">
                                <InputBlock label="Address Line 2" name="address2" value={formData.address2} onChange={handleChange} />
                            </div>

                            <InputBlock label="City" name="city" value={formData.city} onChange={handleChange} />
                            <InputBlock label="State" name="state" value={formData.state} onChange={handleChange} />
                            <InputBlock label="Zip / Postal Code" name="zip" value={formData.zip} onChange={handleChange} />
                            <InputBlock label="Country" name="country" value={formData.country} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={() => navigate("/")}
                        className="px-6 py-2.5 bg-white shadow-md text-gray-500 rounded-md text-sm cursor-pointer">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`px-6 py-2.5 bg-[#0D9488] hover:opacity-80 cursor-pointer
                            rounded-md text-sm font-medium text-white shadow-md ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </form>
        </main>
    );
}

function InputBlock({ label, name, value, onChange }) {
    return (
        <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {label}
            </label>
            <input
                name={name}
                value={value || ""} 
                onChange={onChange}
                className="w-full py-1.5 pl-2 rounded-lg bg-white text-slate-900 shadow-sm
           border border-gray-300
           focus:border-gray-300
           focus:ring-1 focus:ring-gray-300
           outline-none"

            />
        </div>
    );
}
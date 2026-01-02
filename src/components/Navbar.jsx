import { Link, useNavigate, useLocation } from 'react-router-dom';
export default function Navbar() {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const navigate = useNavigate();
    const location = useLocation();
    const handleSearch = (e) => {
        const query = e.target.value;

        // Always navigate to inventory page with the search query
        // "replace: true" prevents cluttering the browser history with every keystroke
        navigate(`/inventory?search=${encodeURIComponent(query)}`, { replace: true });
    };
    const searchParams = new URLSearchParams(location.search);
    const currentSearch = searchParams.get("search") || "";
    return (
        <div className="w-full flex items-center justify-between px-3 py-3 bg-white shadow-md no-print">
            <div className="w-1/3 flex items-center">
                <Link to="/" className="pl-2 pr-8 text-[#0D9488] text-2xl font-semibold no-underline">
                    AGS medicals
                </Link>
                <span className="text-gray-200 text-2xl pr-8">|</span>
                <p className="text-2xl font-semibold">
                    {location.pathname === "/inventory"
                        ? "Inventory"
                        : location.pathname === "/bill-process"
                            ? "Bill Processing"
                            : location.pathname === "/billing"
                                ? "Billing"
                                : location.pathname === "/add-meds"
                                    ? "Add Medicine"
                                    : location.pathname === "/setting"
                                        ? "Settings"
                                        : "Sales Overview"}
                </p>
            </div>
            <div className="w-1/3 flex">
                <div className=" flex items-center">
                    <input
                        type="date"
                        value={today}
                        className="pl-2 pr-2 py-2
                        text-sm font-medium
                        text-gray-700 dark:text-gray-300
                        bg-white dark:bg-gray-900
                        border border-gray-300 dark:border-gray-700
                        rounded-md
                        focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                {/* add meds */}
                <Link to="/add-meds">
                    <img
                        className="h-8 pl-5 cursor-pointer hover:opacity-80 transition-opacity"
                        src="images/add.png"
                        alt="Add Medicines"
                    />
                </Link>
                <Link to="/setting">
                    <img className="h-8 px-3 cursor-pointer hover:opacity-80 transition-opacity" src="images/setting.png" alt="" />
                </Link>

                {/* search */}
                <div className="flex items-center gap-2 px-4 py-2 max-w-sm
                                bg-white border border-gray-300 rounded-lg
                                focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500
                                transition">
                    <img
                        src="images/search.png"
                        alt="search"
                        className="h-4 w-4 opacity-60"
                    />

                    <input
                        type="text"
                        value={currentSearch}
                        onChange={handleSearch}
                        placeholder="Search medicines..."
                        className="w-full bg-transparent outline-none
                                    text-sm text-gray-800
                                    placeholder-gray-400"
                    />
                </div>

            </div>


        </div>
    )
}
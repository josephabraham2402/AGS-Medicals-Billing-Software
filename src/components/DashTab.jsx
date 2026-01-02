export default function DashTab({ heading, amount, sub, onClick, isActive }) {
    return (
        <div 
            onClick={onClick}
            className={`bg-white p-6 rounded-xl shadow-md w-[24%] border border-gray-100 ${isActive ? "cursor-pointer transition-transform active:scale-95" : ""}`}
        >
            <p className="text-[#6B7280] font-medium text-sm uppercase tracking-wide">{heading}</p>
            <div className="mt-2">
                <p className="text-3xl font-bold text-gray-900">{amount}</p>
                <sub className="text-[#6B7280] text-xs font-medium block mt-1">{sub}</sub>
            </div>
        </div>
    )
}
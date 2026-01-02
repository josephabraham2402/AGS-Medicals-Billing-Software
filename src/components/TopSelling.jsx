import TextLogo from "./TextLogo";

export default function TopSelling({ name, batch, amount, count }) {
    return (
        <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-none">
            <div className="flex items-center gap-4">
                <TextLogo text={name} />
                <div>
                    <p className="font-bold text-gray-900 text-sm">{name}</p>
                    <p className="text-gray-400 text-xs mt-0.5">Batch: {batch}</p>
                </div>
            </div>

            <div className="text-right">
                <p className="font-bold text-gray-900 text-sm">₹{amount}</p>
                <p className="text-emerald-500 text-xs font-medium mt-0.5">{count} sold</p>
            </div>
        </div>
    )
}
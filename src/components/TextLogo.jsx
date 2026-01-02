export default function TextLogo({ text }) {
    const initials = text ? text.substring(0, 2).toUpperCase() : "MD";
    const getColors = (str) => {
        const colorPairs = [
            { bg: "bg-emerald-100", text: "text-emerald-700" },
            { bg: "bg-blue-100", text: "text-blue-700" },
            { bg: "bg-orange-100", text: "text-orange-700" },
            { bg: "bg-purple-100", text: "text-purple-700" },
            { bg: "bg-pink-100", text: "text-pink-700" },
            { bg: "bg-cyan-100", text: "text-cyan-700" },
        ];
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colorPairs[Math.abs(hash) % colorPairs.length];
    };

    const { bg, text: textColor } = getColors(text);

    return (
        <div className={`h-12 w-12 min-w-[3rem] rounded-lg ${bg} ${textColor} flex items-center justify-center font-bold text-sm`}>
            {initials}
        </div>
    );
}
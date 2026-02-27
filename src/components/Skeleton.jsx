export function SkeletonLine({ width = 'w-full', height = 'h-4' }) {
    return <div className={`skeleton ${width} ${height} rounded`} />;
}

export function SkeletonCard() {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 space-y-3">
            <SkeletonLine width="w-1/2" height="h-5" />
            <SkeletonLine width="w-full" height="h-3" />
            <SkeletonLine width="w-3/4" height="h-3" />
            <div className="flex gap-2 pt-2">
                <div className="skeleton w-8 h-8 rounded-full" />
                <div className="skeleton w-8 h-8 rounded-full" />
            </div>
        </div>
    );
}

export function SkeletonStatCard() {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-start mb-4">
                <SkeletonLine width="w-1/3" height="h-4" />
                <div className="skeleton w-10 h-10 rounded-xl" />
            </div>
            <SkeletonLine width="w-1/2" height="h-8" />
            <SkeletonLine width="w-2/3" height="h-3 mt-2" />
        </div>
    );
}

export function SkeletonBoardColumn() {
    return (
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 min-w-[280px] space-y-3">
            <SkeletonLine width="w-1/2" height="h-5" />
            {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-800 rounded-xl p-4 space-y-2">
                    <SkeletonLine width="w-3/4" height="h-4" />
                    <SkeletonLine width="w-full" height="h-3" />
                    <div className="skeleton w-7 h-7 rounded-full mt-2" />
                </div>
            ))}
        </div>
    );
}

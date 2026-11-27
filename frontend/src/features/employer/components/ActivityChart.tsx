interface Props { data: { date: string; applications: number }[] }

const short = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export default function ActivityChart({ data }: Props) {
    if (data.length === 0) return <p className="py-8 text-center text-sm text-[#667085]">No activity yet.</p>;
    const max = Math.max(1, ...data.map((d) => d.applications));
    const total = data.reduce((sum, d) => sum + d.applications, 0);

    return (
        <div>
            <div className="flex h-[130px] items-end gap-[3px]" role="img" aria-label={`${total} applications in the last ${data.length} days`}>
                {data.map((d) => (
                    <div
                        key={d.date}
                        title={`${short(d.date)}: ${d.applications} application${d.applications === 1 ? '' : 's'}`}
                        style={{ height: `${Math.max(3, (d.applications / max) * 100)}%` }}
                        className={`flex-1 rounded-t-[3px] ${d.applications ? 'bg-[#28508E] hover:bg-[#1E3E70]' : 'bg-[#E4E7EC]'}`}
                    />
                ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-[#667085]">
                <span>{short(data[0].date)}</span>
                <span>{short(data[data.length - 1].date)}</span>
            </div>
        </div>
    );
}

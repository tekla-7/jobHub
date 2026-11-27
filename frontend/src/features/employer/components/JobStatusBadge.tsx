import type { JobStatus } from '../../jobs/constants';

const STYLE: Record<JobStatus, string> = {
    active: 'bg-[#E3F5EC] text-[#12805C]',
    draft: 'bg-[#EEF0F2] text-[#667085]',
    closed: 'bg-[#FDF1DF] text-[#B26A00]',
};

export default function JobStatusBadge({ status }: { status: string }) {
    const cls = STYLE[status as JobStatus] ?? STYLE.draft;
    return <span className={`inline-flex rounded-[5px] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${cls}`}>{status}</span>;
}

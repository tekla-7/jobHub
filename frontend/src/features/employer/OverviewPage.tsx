import {Link} from "react-router-dom";
import {useCan} from "../auth/permissions";
import {PATHS} from "../../routes/paths";
import PageHeader from "../../shared/components/PageHeader";
import ErrorState from "../../shared/components/ErrorState";
import EmptyState from "../../shared/components/EmptyState";
import StatusBadge from "../applications/components/StatusBadge";
import {formatDate} from "../jobs/format";
import {useCompanyContext} from "./useCompantContext";
import {useOverview} from "./hooks";
import ActivityChart from "./components/ActivityChart";

function Stat({ label, value, to }: { label: string; value: number | string; to?: string }) {
    const body = (
        <>
            <b className="block text-[26px] font-bold leading-none">{value}</b>
            <span className="mt-2 block text-[13px] text-[#667085]">{label}</span>
        </>
    );
    const cls = 'rounded-[10px] border border-[#E4E7EC] bg-white p-5';
    return to ? <Link to={to} className={`${cls} transition-colors hover:border-[#28508E]`}>{body}</Link> : <div className={cls}>{body}</div>;
}

export default function OverviewPage() {
    const { companyId, company } = useCompanyContext();
    const { data, isPending, isError, refetch } = useOverview(companyId);
    const canPost = useCan('jobs.manage');

    const postJob = canPost && (
        <Link to={`${PATHS.employer}/jobs/new`} className="rounded-lg bg-[#28508E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3E70]">+ Post a job</Link>
    );

    return (
        <div className="mx-auto max-w-[1000px]">
            <PageHeader title={`${company?.name ?? 'Company'} overview`} subtitle="Your hiring at a glance." action={postJob || undefined} />

            {isError ? <ErrorState onRetry={refetch} /> : isPending ? (
                <div className="space-y-4" aria-hidden>
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-[92px] animate-pulse rounded-[10px] bg-[#EEF0F2]" />)}</div>
                    <div className="h-[220px] animate-pulse rounded-[10px] bg-[#EEF0F2]" />
                </div>
            ) : data.activeJobs === 0 && data.totalApplicants === 0 ? (
                <EmptyState
                    title="Post your first job"
                    text="Your dashboard fills up with applicants and activity as soon as a job is live."
                    action={canPost ? { label: 'Post a job', to: `${PATHS.employer}/jobs/new` } : undefined}
                />
            ) : (
                <>
                    <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                        <Stat label="Active jobs" value={data.activeJobs} to={`${PATHS.employer}/jobs`} />
                        <Stat label="Total applicants" value={data.totalApplicants} />
                        <Stat label="Interviews" value={data.interviews} />
                        <Stat label="Hired" value={data.hired} />
                    </div>

                    <section className="mb-6 rounded-[10px] border border-[#E4E7EC] bg-white p-5">
                        <h2 className="mb-4 text-[15px] font-bold">Applicant activity <span className="font-normal text-[#667085]">· last 30 days</span></h2>
                        <ActivityChart data={data.activity} />
                    </section>

                    <section>
                        <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.06em] text-[#667085]">Recent applicants</h2>
                        {data.recentApplicants.length === 0 ? (
                            <p className="rounded-[10px] border border-[#E4E7EC] bg-white p-6 text-sm text-[#667085]">No applicants yet.</p>
                        ) : (
                            <div className="overflow-x-auto rounded-[10px] border border-[#E4E7EC] bg-white">
                                <table className="w-full min-w-[560px] text-left text-[13.5px]">
                                    <thead>
                                    <tr className="border-b border-[#E4E7EC] text-[11px] uppercase tracking-wider text-[#667085]">
                                        <th className="px-5 py-3 font-bold">Candidate</th><th className="px-5 py-3 font-bold">Job</th><th className="px-5 py-3 font-bold">Applied</th><th className="px-5 py-3 font-bold">Status</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {data.recentApplicants.map((a) => (
                                        <tr key={a._id} className="border-b border-[#E4E7EC] last:border-0">
                                            <td className="px-5 py-3.5 font-semibold">{a.candidateName}</td>
                                            <td className="px-5 py-3.5">
                                                <Link to={`${PATHS.employer}/jobs/${a.jobId}/applicants`} className="text-[#28508E] hover:underline">{a.jobTitle}</Link>
                                            </td>
                                            <td className="px-5 py-3.5 text-[#667085]">{formatDate(a.createdAt)}</td>
                                            <td className="px-5 py-3.5"><StatusBadge status={a.status} /></td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

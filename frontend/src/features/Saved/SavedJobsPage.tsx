import {useSavedJobList, useToggleSaveJob} from "../jobs/hooks/useSavedJobs";
import PageHeader from "../../shared/components/PageHeader";
import ErrorState from "../../shared/components/ErrorState";
import EmptyState from "../../shared/components/EmptyState";
import {formatSalary, isJobOpen, timeAgo} from "../jobs/format";
import CompanyMark from "../../shared/components/CompanyMark";
import {Link} from "react-router-dom";
import {PATHS} from "../../routes/paths";
import {labelOf} from "../jobs/constants";

export default function SavedJobsPage() {
    const { data, isPending, isError, refetch } = useSavedJobList();
    const toggle = useToggleSaveJob();

    return (
        <div className="mx-auto max-w-[900px]">
            <PageHeader title="Saved jobs" subtitle={data ? `${data.length} saved` : undefined} />

            {isError ? <ErrorState onRetry={refetch} /> : isPending ? (
                <div className="space-y-4" aria-hidden>{[0, 1, 2].map((i) => <div key={i} className="h-[112px] animate-pulse rounded-[10px] bg-[#EEF0F2]" />)}</div>
            ) : data.length === 0 ? (
                <EmptyState title="You haven't saved any jobs yet" text="Tap the bookmark on a job to keep it here for later." action={{ label: 'Browse jobs', to: PATHS.jobs }} />
            ) : (
                <ul className="space-y-4">
                    {data?.map(({ job, createdAt }) => {
                        const open = isJobOpen(job);
                        return (
                            <li key={job._id} className="rounded-[10px] border border-[#E4E7EC] bg-white p-5">
                                <div className="flex items-start gap-4">
                                    <CompanyMark name={job.company.name} logo={job.company.logo} />
                                    <div className="min-w-0 flex-1">
                                        <h3 className="truncate text-[15px] font-bold"><Link to={`${PATHS.jobs}/${job._id}`} className="hover:text-[#28508E]">{job.title}</Link></h3>
                                        <p className="mt-0.5 text-[13px] text-[#667085]">{job.company.name} · {job.location} · {labelOf(job.workplaceType)} · {labelOf(job.employmentType)}</p>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <b className="text-sm">{formatSalary(job.salaryMin, job.salaryMax)}</b>
                                        <p className="mt-0.5 text-xs text-[#667085]">Saved {timeAgo(createdAt)}</p>
                                    </div>
                                </div>
                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                    {open ? (
                                        <Link to={`${PATHS.jobs}/${job._id}`} className="rounded-lg bg-[#28508E] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1E3E70]">Apply</Link>
                                    ) : (
                                        <span className="rounded-lg bg-[#EEF0F2] px-4 py-2 text-[13px] font-semibold text-[#667085]">Applications closed</span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => toggle.mutate({ id: job._id, saved: true })}
                                        className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-2 text-[13px] font-semibold hover:bg-[#F8F9FB]"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

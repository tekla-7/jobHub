import Modal from "../../shared/components/Modal";
import {Application, ApplicationStatus} from "./types";
import {canWithdraw, STATUS_FLOW, STATUS_LABEL} from "./constants";
import {useApplications, useWithdrawApplication} from "./useApplications";
import {useState} from "react";
import ErrorState from "../../shared/components/ErrorState";
import EmptyState from "../../shared/components/EmptyState";
import PageHeader from "../../shared/components/PageHeader";
import {PATHS} from "../../routes/paths";
import CompanyMark from "../../shared/components/CompanyMark";
import {Link} from "react-router-dom";
import {formatDate} from "../jobs/format";
import StatusBadge from "./components/StatusBadge";
import StatusStepper from "./components/StatusStepper";
import getErrorMessage from "../../shared/utils/errorMessage";

type Tab = 'all' | ApplicationStatus;
const TABS: Tab[] = ['all', ...STATUS_FLOW, 'rejected'];

export default function ApplicationsPage() {
    const { data, isPending, isError, refetch } = useApplications();
    const withdraw = useWithdrawApplication();
    const [tab, setTab] = useState<Tab>('all');
    const [target, setTarget] = useState<Application | null>(null);

    const count = (t: Tab) => (t === 'all' ? data?.items?.length ?? 0 : data?.items?.filter((a) => a.status === t).length ?? 0);
    const list = data?.items?.filter((a) => tab === 'all' || a.status === tab) ?? [];

    const confirmWithdraw = () => {
        if (!target) return;
        withdraw.mutate(target._id, { onSuccess: () => setTarget(null) });
    };
    const closeModal = () => { setTarget(null); withdraw.reset(); };

    return (
        <div className="mx-auto max-w-[900px]">
            <PageHeader title="Applications" subtitle="Track every job you've applied to." />

            {isError ? <ErrorState onRetry={refetch} /> : isPending ? (
                <div className="space-y-4" aria-hidden>{[0, 1, 2].map((i) => <div key={i} className="h-[150px] animate-pulse rounded-[10px] bg-[#EEF0F2]" />)}</div>
            ) : data?.totalCount === 0 ? (
                <EmptyState title="You haven't applied to any jobs yet" text="When you apply, you'll be able to follow each application here." action={{ label: 'Browse jobs', to: PATHS.jobs }} />
            ) : (
                <>
                    <div role="tablist" aria-label="Filter by status" className="mb-5 flex flex-wrap gap-2">
                        {TABS.map((t) => (
                            <button
                                key={t}
                                role="tab"
                                aria-selected={tab === t}
                                type="button"
                                onClick={() => setTab(t)}
                                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold ${tab === t ? 'border-[#28508E] bg-[#28508E] text-white' : 'border-[#E4E7EC] bg-white text-[#1E2530] hover:bg-[#F8F9FB]'}`}
                            >
                                {t === 'all' ? 'All' : STATUS_LABEL[t]} <span className={tab === t ? 'text-white/80' : 'text-[#667085]'}>{count(t)}</span>
                            </button>
                        ))}
                    </div>

                    {list.length === 0 ? (
                        <EmptyState title={`No applications in "${tab === 'all' ? 'All' : STATUS_LABEL[tab]}"`} />
                    ) : (
                        <ul className="space-y-4">
                            {list.map((a) => (
                                <li key={a._id} className="rounded-[10px] border border-[#E4E7EC] bg-white p-5">
                                    <div className="flex items-start gap-4">
                                        <CompanyMark name={a.job?.company.name ?? '?'} logo={a.job?.company.logo} />
                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-[15px] font-bold">
                                                {a.job ? <Link to={`${PATHS.jobs}/${a.job._id}`} className="hover:text-[#28508E]">{a.job.title}</Link> : 'This job is no longer available'}
                                            </h3>
                                            <p className="mt-0.5 text-[13px] text-[#667085]">
                                                {a.job ? `${a.job.company.name} · ${a.job.location} · ` : ''}Applied {formatDate(a.createdAt)}
                                            </p>
                                        </div>
                                        <StatusBadge status={a.status} />
                                    </div>

                                    {a.status === 'rejected' ? (
                                        <p className="mt-4 rounded-lg bg-[#FBE7E4] px-4 py-3 text-[13px] text-[#C0392B]">The employer decided not to move forward with this application.</p>
                                    ) : (
                                        <div className="mt-5 px-1"><StatusStepper status={a.status} /></div>
                                    )}

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {a.job && <Link to={`${PATHS.jobs}/${a.job._id}`} className="rounded-lg border border-[#E4E7EC] bg-white px-3.5 py-2 text-[13px] font-semibold hover:bg-[#F8F9FB]">View job</Link>}
                                        {canWithdraw(a.status) && (
                                            <button type="button" onClick={() => setTarget(a)} className="rounded-lg border border-[#E4E7EC] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#C0392B] hover:bg-[#FBE7E4]">Withdraw</button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}

            <Modal open={!!target} onClose={closeModal} title="Withdraw application">
                <h2 className="text-[17px] font-bold">Withdraw your application?</h2>
                <p className="mt-2 text-sm text-[#667085]">
                    {target?.job ? `Your application for ${target.job.title} at ${target.job.company.name} will be removed. ` : ''}This can't be undone.
                </p>
                {withdraw.isError && <div role="alert" className="mt-3 rounded-lg bg-[#FBE7E4] px-3 py-2.5 text-[13px] text-[#C0392B]">{getErrorMessage(withdraw.error)}</div>}
                <div className="mt-5 flex justify-end gap-2.5">
                    <button type="button" onClick={closeModal} className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#F8F9FB]">Keep application</button>
                    <button type="button" onClick={confirmWithdraw} disabled={withdraw.isPending} className="rounded-lg bg-[#C0392B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a53024] disabled:opacity-60">
                        {withdraw.isPending ? 'Withdrawing…' : 'Withdraw'}
                    </button>
                </div>
            </Modal>
        </div>
    );
}

import {Link, useNavigate, useSearchParams} from "react-router-dom";
import {useAppDispatch, useAppSelector} from "../../store/hooks";
import {useMutation, useQuery} from "@tanstack/react-query";
import {fetchInvitation, respondToInvitation} from "./api";
import {setUser, switchContext} from "../../store/user-slice";
import {PATHS} from "../../routes/paths";
import {btnPrimary, linkStrong} from "../auth/authStyles";
import {AuthCard} from "../auth/layout/AuthCard";
import getErrorMessage from "../../shared/utils/errorMessage";
import React from "react";
import CompanyMark from "../../shared/components/CompanyMark";
import {cap} from "../../shared/utils/utils";

export default function AcceptInvitationPage() {
    const [params] = useSearchParams();
    const token = params.get('token') ?? '';
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = useAppSelector((s) => s.auth.user);

    const invitation = useQuery({ queryKey: ['invitation', token], queryFn: () => fetchInvitation(token), enabled: !!token, retry: false });

    const accept = useMutation({
        mutationFn: async () => {
            await respondToInvitation('accept', token);
            return fetchMe();
        },
        onSuccess: (me) => {
            const known = new Set(user?.memberships.map((m) => m.company._id));
            const joined = me.memberships.find((m) => !known.has(m.company._id)) ?? me.memberships.find((m) => m.company._id === invitation.data?.company._id);
            dispatch(setUser(me));
            if (joined) dispatch(switchContext(joined.company._id));
            navigate(joined ? PATHS.employer : PATHS.dashboard, { replace: true });
        },
    });
    const decline = useMutation({ mutationFn: () => respondToInvitation('reject', token), onSuccess: () => navigate(PATHS.dashboard, { replace: true }) });

    const footer = <Link to={PATHS.dashboard} className={linkStrong}>Go to my dashboard</Link>;
    const busy = accept.isPending || decline.isPending;

    if (!token) return <AuthCard title="Invitation" footer={footer}><p className="text-sm text-[#667085]">This invitation link is incomplete. Ask your teammate to send it again.</p></AuthCard>;
    if (invitation.isPending) return <AuthCard title="Invitation" footer={footer}><p className="text-sm text-[#667085]">Loading your invitation…</p></AuthCard>;
    if (invitation.isError) {
        return (
            <AuthCard title="Invitation not available" footer={footer}>
                <p className="text-sm text-[#667085]">{getErrorMessage(invitation.error)} It may have expired, been cancelled, or already been used.</p>
            </AuthCard>
        );
    }

    const inv = invitation.data;
    return (
        <AuthCard title="You're invited" subtitle={`Join ${inv.company.name} on JobHub.`} footer={footer}>
            <div className="mb-5 flex items-center gap-3 rounded-lg bg-[#F8F9FB] p-4">
                <CompanyMark name={inv.company.name} logo={inv.company.logo} size={48} />
                <div className="min-w-0">
                    <b className="block truncate text-[15px]">{inv.company.name}</b>
                    <span className="text-[13px] text-[#667085]">You will join as {inv.role ? cap(inv.role) : 'a team member'}</span>
                </div>
            </div>
            {inv.email && user && inv.email.toLowerCase() !== user.email.toLowerCase() && (
                <p className="mb-4 rounded-lg bg-[#FDF1DF] px-3 py-2.5 text-[13px] text-[#B26A00]">This invitation was sent to {inv.email}, but you are logged in as {user.email}.</p>
            )}
            {(accept.isError || decline.isError) && <div role="alert" className="mb-4 rounded-lg bg-[#FBE7E4] px-3 py-2.5 text-[13px] text-[#C0392B]">{getErrorMessage(accept.error ?? decline.error)}</div>}
            <button type="button" onClick={() => accept.mutate()} disabled={busy} className={btnPrimary}>{accept.isPending ? 'Joining…' : 'Accept invitation'}</button>
            <button type="button" onClick={() => decline.mutate()} disabled={busy} className="mt-3 w-full rounded-lg border border-[#E4E7EC] bg-white py-3 text-sm font-semibold hover:bg-[#F8F9FB] disabled:opacity-60">Decline</button>
        </AuthCard>
    );
}

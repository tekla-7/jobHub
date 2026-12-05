import {CompanyRole} from "../auth/auth.types";
import {api} from "../../core/api";

export interface InvitationInfo {
    email: string;
    role: CompanyRole;
    company: { _id: string; name: string; logo?: string };
    expiresAt?: string;
}

export async function fetchInvitation(token: string): Promise<InvitationInfo> {
    const d = unwrap<any>((await api.get('/invitations', { params: { token } })).data);
    const i = d?.invitation ?? d;
    const c = i?.company ?? {};
    return {
        email: i?.email ?? '',
        role: i?.role,
        company: { _id: idOf(c), name: c.name ?? 'a company', logo: c.logo || c.profileImg || undefined },
        expiresAt: i?.expiresAt,
    };
}

export const respondToInvitation = (action: 'accept' | 'reject', token: string) =>
    api.patch(`/invitations/${action}`, { token }).then((r) => r.data);

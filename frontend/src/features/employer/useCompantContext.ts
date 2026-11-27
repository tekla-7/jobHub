import {useAppSelector} from "../../store/hooks";
import {selectActiveMembership} from "../auth/authSelector";

export function useCompanyContext() {
    const membership = useAppSelector(selectActiveMembership);
    return { companyId: membership?.company._id ?? '', company: membership?.company ?? null, role: membership?.role };
}

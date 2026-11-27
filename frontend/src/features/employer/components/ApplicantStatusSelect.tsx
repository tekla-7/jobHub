import {ApplicationStatus} from "../../applications/types";
import {ALL_STATUSES, STATUS_LABEL, STATUS_STYLE} from "../../applications/constants";

interface Props { value: ApplicationStatus; onChange: (s: ApplicationStatus) => void; disabled?: boolean; label: string }

export default function ApplicantStatusSelect({ value, onChange, disabled, label }: Props) {
    return (
        <select
            aria-label={label}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value as ApplicationStatus)}
            className={`cursor-pointer rounded-md border-0 px-2.5 py-1.5 text-[12px] font-bold outline-none focus:ring-2 focus:ring-[#E9EEF7] disabled:cursor-default ${STATUS_STYLE[value]}`}
        >
            {ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
    );
}

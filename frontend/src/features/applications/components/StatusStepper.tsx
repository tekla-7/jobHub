import {STATUS_FLOW, STATUS_LABEL} from "../constants";
import {ApplicationStatus} from "../types";

export default function StatusStepper({ status }: { status: ApplicationStatus }) {
    const current = STATUS_FLOW.indexOf(status);
    const hired = status === 'hired';

    return (
        <ol className="flex items-start" aria-label={`Status: ${STATUS_LABEL[status]}`}>
            {STATUS_FLOW.map((step, i) => {
                const done = i < current || hired;
                const isCurrent = i === current && !hired;
                return (
                    <li key={step} className="flex flex-1 items-start last:flex-none">
                        <div className="flex flex-col items-center gap-1.5">
              <span
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      done ? (hired && i === STATUS_FLOW.length - 1 ? 'bg-[#12805C] text-white' : 'bg-[#28508E] text-white')
                          : isCurrent ? 'bg-[#28508E] text-white ring-4 ring-[#E9EEF7]'
                              : 'bg-[#E4E7EC] text-[#667085]'
                  }`}
              >
                {done ? '✓' : i + 1}
              </span>
                            <span className={`text-[11.5px] ${isCurrent ? 'font-bold text-[#1E2530]' : 'text-[#667085]'}`}>{STATUS_LABEL[step]}</span>
                        </div>
                        {i < STATUS_FLOW.length - 1 && <span className={`mx-2 mt-[11px] h-[3px] flex-1 rounded ${i < current || hired ? 'bg-[#28508E]' : 'bg-[#E4E7EC]'}`} />}
                    </li>
                );
            })}
        </ol>
    );
}

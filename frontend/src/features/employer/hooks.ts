import {
    createJob,
    deleteJob,
    duplicateJob, fetchApplicantProfile,
    fetchApplicants,
    fetchEmployerJob,
    fetchEmployerJobs,
    fetchOverview, setApplicationStatus,
    updateJob
} from "./api";
import {keepPreviousData, useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {JobStatus} from "../jobs/constants";
import {ApplicantsResponse, JobInput} from "./types";
import {ApplicationStatus} from "../applications/types";

export const EMPLOYER_PAGE_SIZE = 10;

export const useOverview = (cid: string) =>
    useQuery({ queryKey: ['overview', cid], queryFn: () => fetchOverview(cid), enabled: !!cid });

export const useEmployerJobs = (cid: string, status: JobStatus, page: number) =>
    useQuery({
        queryKey: ['employer-jobs', cid, status, page],
        queryFn: () => fetchEmployerJobs(cid, { status, page, limit: EMPLOYER_PAGE_SIZE }),
        enabled: !!cid,
        placeholderData: keepPreviousData,
    });

export const useEmployerJob = (cid: string, id?: string) =>
    useQuery({ queryKey: ['employer-job', cid, id], queryFn: () => fetchEmployerJob(cid, id as string), enabled: !!cid && !!id });

function useRefreshJobs(cid: string) {
    const qc = useQueryClient();
    return () => {
        qc.invalidateQueries({ queryKey: ['employer-jobs', cid] });
        qc.invalidateQueries({ queryKey: ['employer-job', cid] });
        qc.invalidateQueries({ queryKey: ['overview', cid] });
        qc.invalidateQueries({ queryKey: ['jobs'] });
    };
}

export function useSaveJob(cid: string, id?: string) {
    const refresh = useRefreshJobs(cid);
    return useMutation({ mutationFn: (body: JobInput) => (id ? updateJob(cid, id, body) : createJob(cid, body)), onSuccess: refresh });
}

export function useSetJobStatus(cid: string) {
    const refresh = useRefreshJobs(cid);
    return useMutation({ mutationFn: ({ id, status }: { id: string; status: JobStatus }) => updateJob(cid, id, { status }), onSuccess: refresh });
}

export function useDuplicateJob(cid: string) {
    const refresh = useRefreshJobs(cid);
    return useMutation({ mutationFn: (id: string) => duplicateJob(cid, id), onSuccess: refresh });
}

export function useDeleteJob(cid: string) {
    const refresh = useRefreshJobs(cid);
    return useMutation({ mutationFn: (id: string) => deleteJob(cid, id), onSuccess: refresh });
}

export const useApplicants = (cid: string, jobId: string, opts: { status?: ApplicationStatus; sort: string; page: number }) =>
    useQuery({
        queryKey: ['applicants', cid, jobId, opts],
        queryFn: () => fetchApplicants(cid, jobId, { ...opts, limit: EMPLOYER_PAGE_SIZE }),
        enabled: !!cid && !!jobId,
        placeholderData: keepPreviousData,
    });

export function useSetApplicantStatus(cid: string, jobId: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ appId, status }: { appId: string; status: ApplicationStatus }) => setApplicationStatus(cid, appId, status),
        onMutate: async ({ appId, status }) => {
            const key = ['applicants', cid, jobId];
            await qc.cancelQueries({ queryKey: key });
            const snapshots = qc.getQueriesData<ApplicantsResponse>({ queryKey: key });
            qc.setQueriesData<ApplicantsResponse>({ queryKey: key }, (old) => old && { ...old, items: old.items.map((a) => (a._id === appId ? { ...a, status } : a)) });
            return { snapshots };
        },
        onError: (_e, _v, ctx) => ctx?.snapshots.forEach(([k, data]) => qc.setQueryData(k, data)),
        onSettled: () => {
            qc.invalidateQueries({ queryKey: ['applicants', cid, jobId] }); // counts per status change
            qc.invalidateQueries({ queryKey: ['overview', cid] });
            qc.invalidateQueries({ queryKey: ['employer-jobs', cid] });
        },
    });
}

export const useApplicantProfile = (cid: string, appId?: string) =>
    useQuery({ queryKey: ['applicant-profile', cid, appId], queryFn: () => fetchApplicantProfile(cid, appId as string), enabled: !!cid && !!appId });

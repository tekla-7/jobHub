import {ApplicantsResponse, EmployerJob, EmployerJobsResponse, JobInput, Overview} from "./types";
import {api} from "../../core/api";
import {Profile} from "../Profile/type";
import {JobStatus} from "../jobs/constants";
import {ApplicationStatus} from "../applications/types";

export const fetchOverview = (cid: string) => api.get<Overview>(`/companies/${cid}`).then((r) => r.data);

export const fetchEmployerJobs = (cid: string, params: { status: JobStatus; page: number; limit: number }) =>
    api.get<EmployerJobsResponse>(`/jobs/company/${cid}`, { params }).then((r) => r.data);
export const fetchEmployerJob = (cid: string, id: string) => api.get<EmployerJob>(`/companies/${cid}/jobs/${id}`).then((r) => r.data);
export const createJob = (cid: string, body: JobInput) => api.post<EmployerJob>(`/jobs/company/${cid}`, body).then((r) => r.data);
export const updateJob = (cid: string, id: string, body: Partial<JobInput>) => api.patch<EmployerJob>(`/jobs/company/${cid}/${id}`, body).then((r) => r.data);
export const deleteJob = (cid: string, id: string) => api.delete(`/jobs/company/${cid}/jobs/${id}`).then((r) => r.data);
export const duplicateJob = (cid: string, id: string) => api.post<EmployerJob>(`/companies/${cid}/${id}`).then((r) => r.data);

export const fetchApplicants = (cid: string, jobId: string, params: { status?: ApplicationStatus; sort: string; page: number; limit: number }) =>
    api.get<ApplicantsResponse>(`/applications/companies/${cid}/jobs/${jobId}/applicants`, { params }).then((r) => r.data);
export const setApplicationStatus = (cid: string, appId: string, status: ApplicationStatus) =>
    api.patch(`/applications/${appId}/companies/${cid}/status`, { status }).then((r) => r.data);
export const fetchApplicantProfile = (cid: string, appId: string) =>
    api.get<Profile>(`/companies/${cid}/applications/${appId}/profile`).then((r) => r.data);

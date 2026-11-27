import {JobStatus} from "../jobs/constants";
import {ApplicationStatus} from "../applications/types";
import {Job} from "../jobs/types/job.type";

export interface EmployerJob extends Job { applicantsCount: number }

export interface EmployerJobsResponse {
    items: EmployerJob[];
    total: number;
    page: number;
    pages: number;
    counts: Record<JobStatus, number>;
}

export interface JobInput {
    title: string;
    description: string;
    location: string;
    department: string;
    employmentType: string;
    workplaceType: string;
    salaryMin?: number | null;
    salaryMax?: number | null;
    skills: string[];
    endAt: string | null;
    status: JobStatus;
}

export interface Applicant {
    _id: string;
    status: ApplicationStatus;
    createdAt: string;
    coverNote?: string;
    candidate: {
        _id: string;
        name: string;
        avatarUrl?: string;
        headline?: string;
        skills: string[];
        experienceMonths: number; // calculated by the API from the work experience dates
    };
}

export interface ApplicantsResponse {
    items: Applicant[];
    total: number;
    page: number;
    pages: number;
    counts: Record<ApplicationStatus | 'all', number>;
    job: { _id: string; title: string };
}

export interface Overview {
    activeJobs: number;
    totalApplicants: number;
    interviews: number;
    hired: number;
    activity: { date: string; applications: number }[]; // last 30 days, one entry per day
    recentApplicants: { _id: string; jobId: string; jobTitle: string; candidateName: string; status: ApplicationStatus; createdAt: string }[];
}

import {SortKey} from "../constants";
import {Job} from "./job.type";

export interface JobFilters{
    search:string,
    location:string,
    department:string[],
    employmentType:string[],
    workplaceType:string[],
    skills:string[],
    salaryMin?:number,
    salaryMax?:number,
    sort:SortKey,
    page:number,
}
export interface SavedJob {
    job: Job; createdAt: string;
}
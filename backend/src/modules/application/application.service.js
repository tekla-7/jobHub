import JobsModel from "../jobs/jobs.model.js";
import applicationModel from "./application.model.js";
import Company from "../company/company.model.js";
import {APPLICATION_STATUS} from "./application.constants.js";

export const findApplication=filter=>applicationModel.findOne(filter)
export const createApplication=createApplication=>applicationModel.create(createApplication)
export const userApplication=id=>applicationModel.find({candidate:id})
export const companyApplication = async (companyId) => {
    const jobs = await JobsModel.find({ company: companyId }).select('_id');

    return applicationModel.find({
        job: { $in: jobs.map(job => job._id) }
    });
};
export const count=(filter)=>applicationModel.countDocuments(filter)
export const getApplicationById=(id)=>applicationModel.findById(id)
export const isApplicationActive=(application)=>application.status!==APPLICATION_STATUS[3]&&application.status!==APPLICATION_STATUS[4]&&application.status!==APPLICATION_STATUS[5]

import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";

const serverError=(res,error)=>{
    console.log(error);
    return res.status(500).json({
        message:"Internal server error.",
        success:false
    });
}

const isEmpty=(value)=>value===undefined||value===null||String(value).trim()==="";

// escape user text so characters like "C++" don't break the regex search
const escapeRegex=(text)=>text.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");

// admin post krega job
export const postJob = async (req, res) => {
    try {
        const { title, description, requirements, salary, location, jobType, experience, position, companyId } = req.body;
        const userId = req.id;

        // experience can be 0 for freshers, so check for empty values instead of falsy ones
        if ([title, description, requirements, salary, location, jobType, experience, position, companyId].some(isEmpty)) {
            return res.status(400).json({
                message: "Something is missing.",
                success: false
            })
        };
        if (isNaN(Number(salary)) || isNaN(Number(experience)) || isNaN(Number(position)) || Number(position) <= 0) {
            return res.status(400).json({
                message: "Salary, experience and positions must be valid numbers.",
                success: false
            })
        }
        const company = await Company.findById(companyId);
        if (!company || company.userId.toString() !== userId) {
            return res.status(403).json({
                message: "You can only post jobs for your own company.",
                success: false
            })
        }
        const job = await Job.create({
            title,
            description,
            requirements: requirements.split(",").map(r => r.trim()).filter(Boolean),
            salary: Number(salary),
            location,
            jobType,
            experienceLevel: Number(experience),
            position: Number(position),
            company: companyId,
            created_by: userId
        });
        return res.status(201).json({
            message: "New job created successfully.",
            job,
            success: true
        });
    } catch (error) {
        return serverError(res,error);
    }
}
// student k liye
export const getAllJobs = async (req, res) => {
    try {
        const keyword = escapeRegex(req.query.keyword || "");
        const query = {
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
                { location: { $regex: keyword, $options: "i" } },
                { jobType: { $regex: keyword, $options: "i" } },
            ]
        };
        const jobs = await Job.find(query).populate({
            path: "company"
        }).sort({ createdAt: -1 });
        return res.status(200).json({
            jobs,
            success: true
        })
    } catch (error) {
        return serverError(res,error);
    }
}
// student
export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate({
            path:"applications"
        }).populate({
            path:"company"
        });
        if (!job) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({ job, success: true });
    } catch (error) {
        return serverError(res,error);
    }
}
// admin kitne job create kra hai abhi tk
export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.id;
        const jobs = await Job.find({ created_by: adminId }).populate({
            path:'company'
        }).sort({ createdAt: -1 });
        return res.status(200).json({
            jobs,
            success: true
        })
    } catch (error) {
        return serverError(res,error);
    }
}

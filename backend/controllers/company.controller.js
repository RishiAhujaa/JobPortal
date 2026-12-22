import { Company } from "../models/company.model.js";
import { uploadFile } from "../utils/cloudinary.js";

const serverError=(res,error)=>{
    console.log(error);
    return res.status(500).json({
        message:"Internal server error.",
        success:false
    });
}

export const registerCompany=async(req,res)=>{
    try{
        const companyName=req.body.companyName?.trim();
        if(!companyName)
        {
            return res.status(400).json({
                message:"Company name is required",
                success:false
            });
        }

        let company=await Company.findOne({name:companyName});
        if(company){
            return res.status(400).json({
           message:"You cannot register same company",
           success:false,
            })
        }

        company=await Company.create({
            name:companyName,
            userId:req.id,
        });
        return res.status(201).json({
            message:"Company registered successfully.",
            company,
            success:true
        })

    }catch(error)
    {
        return serverError(res,error);
    }
}

export const getCompany=async (req,res)=>{
  try{
    const userId=req.id;
    const companies=await Company.find({userId}).sort({createdAt:-1});
    return res.status(200).json({
        companies,
        success: true,
    });

  }catch(error)
  {
    return serverError(res,error);
  }
}

export const getCompanyById=async (req,res)=>{
    try {
        const companyId=req.params.id;
        const company=await Company.findById(companyId);
        if(!company)
        {
            return res.status(404).json({
                message:"Company not found",
                success:false
            })

        }
        return res.status(200).json({
            company,
            success:true
        })

    } catch (error) {
        return serverError(res,error);
    }
}
export const updateCompany = async (req, res) => {
    try {
        const { name, description, website, location } = req.body;

        const company = await Company.findById(req.params.id);
        if (!company) {
            return res.status(404).json({
                message: "Company not found.",
                success: false
            })
        }
        // only the recruiter who registered the company can edit it
        if (company.userId.toString() !== req.id) {
            return res.status(403).json({
                message: "You are not allowed to update this company.",
                success: false
            })
        }
        if (name && name !== company.name) {
            const nameTaken = await Company.findOne({ name });
            if (nameTaken) {
                return res.status(400).json({
                    message: "A company with this name already exists.",
                    success: false
                })
            }
            company.name = name;
        }
        if (description !== undefined) company.description = description;
        if (website !== undefined) company.website = website;
        if (location !== undefined) company.location = location;

        const logo = await uploadFile(req.file);
        if (logo) company.logo = logo;

        await company.save();

        return res.status(200).json({
            message:"Company information updated.",
            company,
            success:true
        })

    } catch (error) {
        return serverError(res,error);
    }
}

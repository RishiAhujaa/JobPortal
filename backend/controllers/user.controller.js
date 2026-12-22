import {User} from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { uploadFile } from "../utils/cloudinary.js";

const serverError=(res,error)=>{
    console.log(error);
    return res.status(500).json({
        message:"Internal server error.",
        success:false
    });
}

export const register=async(req,res)=>{
    try{
        const {fullname,email,phoneNumber,password,role}=req.body;
        if(!fullname||!email||!phoneNumber||!password||!role)
        {
            return res.status(400).json({
                message:"Something is missing",
                success:false
            });
        };
        if(!['student','recruiter'].includes(role))
        {
            return res.status(400).json({
                message:"Invalid role.",
                success:false
            });
        }
        const user=await User.findOne({email});
        if(user)
        {
            return res.status(400).json({
                message:'User already exist with this email.',
                success:false,
            })
        }
        const profilePhoto=await uploadFile(req.file);
        const hashedPassword=await bcrypt.hash(password,10);
        await User.create({
            fullname,
            email,
            phoneNumber,
            password:hashedPassword,
            role,
            profile:{
                profilePhoto:profilePhoto||""
            }
        });
        return res.status(201).json({
            message:"Account created successfully",
            success:true
        });

    }catch(error)
    {
        return serverError(res,error);
    }
}
export const login=async(req,res)=>{
    try{
        const {email,password,role}=req.body;
        if(!email||!password||!role)
            {
                return res.status(400).json({
                    message:"Something is missing",
                    success:false
                });
            };
         let user=await User.findOne({email});
          if(!user)
          {
            return res.status(400).json({
                message:"Incorrect email or password.",
                success:false
            });
          }
          const isPasswordMatch=await bcrypt.compare(password,user.password);
          if(!isPasswordMatch)
          {
            return res.status(400).json({
                message:"Incorrect email or password.",
                success:false,
            })
          }
          if(role!=user.role)
          {
            return res.status(400).json({
                message:"Account doesnot exist with current role.",
                success:false
            })
          }
          const tokenData={
            userId:user._id
          }
          const token= await jwt.sign(tokenData,process.env.SECRET_KEY,{expiresIn:'1d'});
          user={
            _id:user._id,
            fullname:user.fullname,
            email:user.email,
            phoneNumber:user.phoneNumber,
            role:user.role,
            profile:user.profile
          }
          return res.status(200).cookie("token",token,{maxAge:1*24*60*60*1000,httpOnly:true,sameSite:'none',secure:true}).json({
            message:`Welcome back ${user.fullname}`,
            user,
            success:true
          })
    }catch(error){
       return serverError(res,error);
    }
}
export const logout=async(req,res)=>{
    try{
             return res.status(200).cookie("token","",{maxAge:0,httpOnly:true,sameSite:'none',secure:true}).json({
                message:"Logged out successfully",
                success:true
             })

    }

    catch(error){
        return serverError(res,error);
    }
}
export const updateProfile=async(req,res)=>{
    try{
       const {fullname,email,phoneNumber,bio,skills}=req.body;
       const file=req.file;
    let skillsArray;
    if(skills)
        { skillsArray=skills.split(",").map(skill=>skill.trim()).filter(Boolean);}
            const userId=req.id;
            let user=await User.findById(userId);
            if(!user){
                return res.status(400).json(
                    {
                        message:"User not found.",
                        success:false
                    }
                )
            }
            if(email && email!==user.email)
            {
                const emailTaken=await User.findOne({email});
                if(emailTaken)
                {
                    return res.status(400).json({
                        message:"This email is already in use.",
                        success:false
                    })
                }
            }
            if(fullname)
            {user.fullname=fullname}
            if(email)
            {user.email=email}
            if(phoneNumber)
            {user.phoneNumber=phoneNumber}
            if(bio)
           { user.profile.bio=bio}
            if(skills)
          {  user.profile.skills=skillsArray}
            // resume upload
            const resumeUrl=await uploadFile(file);
            if(resumeUrl)
            {
                user.profile.resume=resumeUrl;
                user.profile.resumeOriginalName=file.originalname;
            }
            await user.save();
            user={
                _id:user._id,
                fullname:user.fullname,
                email:user.email,
                phoneNumber:user.phoneNumber,
                role:user.role,
                profile:user.profile
              }
              return res.status(200).json({
                message:"Profile updated successfully.",
                user,
                success:true
              })
            }
    catch(error){
        return serverError(res,error);
    }
}

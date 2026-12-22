import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { postJob,getAdminJobs, getAllJobs, getJobById } from "../controllers/job.controller.js";
const router=express.Router();
router.route("/post").post(isAuthenticated,postJob);
// job listings and details are public so logged-out visitors can browse
router.route("/get").get(getAllJobs);
router.route("/getadminjobs").get(isAuthenticated,getAdminJobs);
router.route("/get/:id").get(getJobById);
export default router;

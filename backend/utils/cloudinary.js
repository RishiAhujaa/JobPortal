import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import getDataUri from "./datauri.js";

// ES module imports run before index.js calls dotenv.config(), so load env here too
dotenv.config({});

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET,
});

const isCloudinaryConfigured = () =>
    Boolean(process.env.CLOUD_NAME && process.env.API_KEY && process.env.API_SECRET);

// Uploads a multer memory-storage file and returns its URL.
// Returns null when there is no file or Cloudinary is not configured.
export const uploadFile = async (file) => {
    if (!file) return null;
    if (!isCloudinaryConfigured()) {
        console.warn("Cloudinary is not configured (CLOUD_NAME, API_KEY, API_SECRET); skipping file upload.");
        return null;
    }
    const fileUri = getDataUri(file);
    const cloudResponse = await cloudinary.uploader.upload(fileUri.content, { resource_type: "auto" });
    return cloudResponse.secure_url;
};

export default cloudinary;

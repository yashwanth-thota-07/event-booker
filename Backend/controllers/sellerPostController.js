const cloudinary = require("../config/cloudinary");
const sellerPostModel = require("../models/sellerPostModel");

const uploadToCloudinary = (buffer, resourceType) => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            {
                resource_type: resourceType
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        ).end(buffer);
    });
};

const createPost = async (req, res) => {
    try {

        sellerEmail = req.user.emailID;
        const imageUrls = [];
        const videoUrls = [];

        // Upload images
        for (const file of req.files.images || []) {
            const result = await uploadToCloudinary(
                file.buffer,
                "image"
            );

            imageUrls.push(result.secure_url);
        }

        // Upload videos
        for (const file of req.files.videos || []) {
            const result = await uploadToCloudinary(
                file.buffer,
                "video"
            );

            videoUrls.push(result.secure_url);
        }

        // Create post in MongoDB

        const parsedDate = req.body.date ? new Date(`${req.body.date}T00:00:00.000Z`) : null;
        const eventTimestamp =
            parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate : new Date();

        const post = await sellerPostModel.create({
            images: imageUrls,
            videos: videoUrls,
            title: req.body.title,
            description: req.body.description,
            price: req.body.price,
            location: req.body.location,
            city: req.body.city,
            state: req.body.state,
            country: req.body.country,
            timestamp: eventTimestamp,
            time: req.body.time,
            remainingQuantity: req.body.remainingQuantity,
            totalQuantity: req.body.totalQuantity,
            companyEmail: req.user.emailID,

            // Comes from your seller authentication middleware
            companyName: req.user.companyName
        });

        res.status(201).json({
            message: "Post created successfully",
            post
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Error creating post",
            error: error.message
        });
    }
};

const getPublicIdFromUrl = (url) => {
    const after = String(url).split("/upload/")[1];
    if (!after) return null;
    const parts = after.split("/");
    if (/^v\d+$/.test(parts[0])) {
        parts.shift();
    }
    const last = parts[parts.length - 1];
    parts[parts.length - 1] = last.split(".")[0];
    return parts.join("/");
};

const deletePost = async (req, res) => {
    try {
        const { postId } = req.params;

        const post = await sellerPostModel.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (post.companyEmail !== req.user.emailID) {
            return res.status(403).json({
                message: "Unauthorized"
            });
        }

        // Best-effort cleanup of uploaded media on Cloudinary
        const destroyAll = async (urls, resourceType) => {
            for (const url of urls || []) {
                try {
                    const publicId = getPublicIdFromUrl(url);
                    if (publicId) {
                        await cloudinary.uploader.destroy(publicId, {
                            resource_type: resourceType
                        });
                    }
                } catch (error) {
                    console.error("Failed to delete media:", error.message);
                }
            }
        };

        await destroyAll(post.images, "image");
        await destroyAll(post.videos, "video");

        await sellerPostModel.findByIdAndDelete(postId);

        res.status(200).json({
            message: "Post deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Error deleting post",
            error: error.message
        });
    }
};

module.exports = {
    createPost,
    deletePost
};
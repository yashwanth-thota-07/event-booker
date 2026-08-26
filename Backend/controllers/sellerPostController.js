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

module.exports = {
    createPost
};
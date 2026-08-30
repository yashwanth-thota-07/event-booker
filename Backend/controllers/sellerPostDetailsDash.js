const model = require("../models/sellerPostModel");

const sellerPostDetails = async (req, res) => {
    try {
        const { postId } = req.params;

        const postDetails = await model.findById(postId);

        if (!postDetails) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        // Make sure seller owns this post
        if (postDetails.companyEmail !== req.user.emailID) {
            return res.status(403).json({
                message: "Unauthorized"
            });
        }

        const images = postDetails.images;
        const eventName = postDetails.title;

        const ticketsSold =
            postDetails.totalQuantity -
            postDetails.remainingQuantity;

        const totalRevenue =
            ticketsSold * postDetails.price;

        const remainingTickets =
            postDetails.remainingQuantity;

        const date = postDetails.timestamp;

        res.status(200).json({
            images,
            eventName,
            ticketsSold,
            totalRevenue,
            remainingTickets,
            date
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching post details",
            error: error.message
        });
    }
};

module.exports = {
    sellerPostDetails
};
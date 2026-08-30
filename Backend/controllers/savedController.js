const userModel = require("../models/users2.js");
const sellerPostModel = require("../models/sellerPostModel.js");

const toggleSave = async (req, res) => {
    try {
        const { eventId } = req.body;
        const userId = req.user.userID;

        if (!eventId) {
            return res.status(400).json({
                message: "eventId is required"
            });
        }

        const event = await sellerPostModel.findById(eventId);
        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        const user = await userModel.findOne({ userID: userId });
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        let saved = user.savedEvents || [];
        const exists = saved.includes(eventId);

        if (exists) {
            saved = saved.filter((id) => id !== eventId);
        } else {
            saved.push(eventId);
        }

        user.savedEvents = saved;
        await user.save();

        return res.status(200).json({
            message: exists ? "Removed from saved" : "Saved successfully",
            saved: !exists
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Failed to update saved events"
        });
    }
};

const getSaved = async (req, res) => {
    try {
        const userId = req.user.userID;

        const user = await userModel.findOne({ userID: userId });
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const savedIds = user.savedEvents || [];

        let posts = [];
        if (savedIds.length > 0) {
            posts = await sellerPostModel.find({ _id: { $in: savedIds } });
        }

        return res.status(200).json({
            posts: posts
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Failed to load saved events"
        });
    }
};

module.exports = {
    toggleSave,
    getSaved
};

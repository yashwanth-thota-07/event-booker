const sellerPostModel = require("../models/sellerPostModel");

const getPosts = async (req, res) => {
    try {
        const { search, city, sort } = req.query;

        let query = {};

        // Search by title
        if (search) {
            query.title = {
                $regex: search,
                $options: "i"
            };
        }

        // Filter by city
        if (city) {
            query.city = {
                $regex: city,
                $options: "i"
            };
        }

        // Sorting
        let sortOption = {};

        if (sort === "low") {
            sortOption.price = 1;
        }

        if (sort === "high") {
            sortOption.price = -1;
        }

        const posts = await sellerPostModel
            .find(query)
            .sort(sortOption);

        res.status(200).json({
            message: "Posts found",
            posts: posts
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getPosts
};
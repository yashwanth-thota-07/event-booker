const sellerPostModel = require("../models/sellerPostModel");

const getPosts = async (req, res) => {
    try {
        const { search, city, sort, date } = req.query;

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

        // Filter by date (single day, inclusive on timestamp)
        if (date) {
            const from = new Date(`${date}T00:00:00.000Z`);
            const to = new Date(`${date}T23:59:59.999Z`);
            if (!isNaN(from.getTime()) && !isNaN(to.getTime())) {
                query.timestamp = {
                    $gte: from,
                    $lte: to
                };
            }
        }

        // Sorting
        let sortOption = {};

        if (sort === "low") {
            sortOption.price = 1;
        }

        if (sort === "high") {
            sortOption.price = -1;
        }

        // Newest-posted first as the default (and tiebreak for price sorts)
        sortOption._id = -1;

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
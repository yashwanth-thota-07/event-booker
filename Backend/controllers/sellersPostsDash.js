const model = require('../models/sellerPostModel');

const getSellersPosts = async (req, res) => {
    allPosts = await model.find({companyEmail: req.user.emailID});
    if(!allPosts){
        return res.status(404).json({message: "No posts found for this seller"});
    }
    res.status(200).json({message: "Posts found", posts: allPosts});
}

module.exports = 
    {getSellersPosts}
;
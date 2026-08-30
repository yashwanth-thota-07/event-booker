const model = require("../models/sellerPostModel.js");

const homePage = async (req,res) =>{
    const data = await model.find();
    return res.status(200).json(data);
}


module.exports = homePage ;
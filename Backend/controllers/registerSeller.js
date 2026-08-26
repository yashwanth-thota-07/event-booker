const model = require("../models/sellerModel.js");

const registerSeller = async(req,res)=>{
    const {emailID, password, companyName, phoneNumber} = req.body;
    const emailExists = await model.findOne({emailID});
    if(emailExists){
        return res.status(400).json({message: "Email already exists"});
    }

    const newSeller = await model.create(req.body);
    return res.status(201).json({message: "Seller registered successfully"});

}
module.exports = registerSeller;
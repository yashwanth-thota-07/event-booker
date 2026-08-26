const model = require('../models/sellerModel');
const jwt = require('jsonwebtoken');

const loginSeller = async(req,res)=>{
    const {emailID, password} = req.body;
    const seller = await model.findOne({emailID});
     if(!seller){
        return res.status(400).json({message: "Seller not found"});
     }
     if(seller.password !== password){
        return res.status(400).json({message: "Incorrect password"});
     }
     if(seller.password === password){
        const token = jwt.sign({companyName: seller.companyName,emailID: seller.emailID, role: "seller"}, process.env.JWT_SECRET, {expiresIn: '1d'});
        return res.status(200).json({message: "Login successful", token});
     }
}
module.exports = loginSeller;
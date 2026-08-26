const jwt = require('jsonwebtoken');
const model = require('../models/users2.js');

const authMiddleware = (req,res,next) =>{
    const tokenIN = req.headers.authorization;
    if(!tokenIN){
        return res.status(401).json({message: "No token provided"});
    }
    const token = tokenIN.split(" ")[1];
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if(!decoded){
        return res.status(401).send("Access denied. Invalid token.");
    }
    if(decoded.role !== "user"){
        return res.status(403).send("Access denied. Invalid role.");
    }
    req.user = decoded;
    next();
}

module.exports = authMiddleware;
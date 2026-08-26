const jwt = require('jsonwebtoken');


// this is a middleware to check wether seller is logged in or not

const sellerAuthMiddleware = (req, res, next) =>{
    const token1 = req.headers.authorization;
    if(!token1){
        return res.status(401).json({message: "No token provided"});
    }
    const token = token1.split(" ")[1];
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if(!decoded){
        return res.status(401).json({message: "Invalid token"});
    }
    if(decoded.role !== "seller"){
        return res.status(403).json({message: "Access denied. Invalid role."});
    }
    req.user = decoded;
    next();
}
module.exports = sellerAuthMiddleware;
const model = require('../models/users2.js');
const jwt = require('jsonwebtoken');

const loginUser = async (req, res) =>{
    const { emailID, password } = req.body;

    if (!emailID || !password) {
        return res.status(400).send("Email and password are required");
    }

    const user = await model.findOne({emailID});
    if (!user) {
        return res.status(404).send("User not found. Please register.");
    }

    if (user.password !== password) {
        return res.status(401).send("Invalid password.");
    }
    if (user.password === password) {
        
        const token = jwt.sign({ userID: user.userID,emailID: user.emailID, role: "user" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" });
       return res.status(200).send({
        message: "Login successful",
        token: token
    });
    }
}

module.exports = loginUser;
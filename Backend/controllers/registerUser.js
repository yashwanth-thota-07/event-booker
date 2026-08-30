const model = require("../models/users2");


const RegisterUser = async (req, res) => {
    try {
        const { userID, emailID, password } = req.body;

        if (!userID || !emailID || !password) {
            return res.status(400).send("userID, emailID and password are required");
        }

        const emailExist = await model.findOne({ emailID });
        const userIDExist = await model.findOne({ userID });
        if (userIDExist) {
            return res.status(409).send("userID already exists. Please choose a different userID.");
        }
        if (emailExist) {
            return res.status(409).send("Email already exists. Please login.");
        }

        await model.create({ userID, emailID, password });
        return res.status(201).send("User registered successfully");
    } catch (err) {
        console.error(err);
        return res.status(500).send("Internal server error");
    }
};

module.exports = RegisterUser;
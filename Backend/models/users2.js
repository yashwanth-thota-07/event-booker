const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    userID : {
        type : String,
        required : true,
        unique : true
    },
    emailID : {
         type : String,
        required : true,
        unique : true
    },
    password : {
         type : String,
        required : true
    },
    role : {
        type : String,
        default : "user"
    },
    savedEvents : {
        type : [String],
        default : []
    }
})

const users2Model = mongoose.model("users2Model", userSchema);

module.exports = users2Model;
const mongoose = require('mongoose');

const sellerSchema = new mongoose.Schema({
    companyName:{ type: String, required: true },
    emailID:{ type: String, required: true, unique: true },
    password:{ type: String, required: true },
    phoneNumber:{ type: String, required: true },
    role: { type: String, default: 'seller' }
});

const sellerModel = mongoose.model("sellerModel", sellerSchema);
module.exports = sellerModel;
const mongoose = require('mongoose');
const sellerPostSchema = new mongoose.Schema({
    images: [{ type: String, required: true }],
    videos: [{ type: String }],
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    location: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    time: { type: String, required: true }, 
    totalQuantity: { type: Number, required: true }, 
    remainingQuantity: { type: Number, required: true },
    companyEmail: { type: String, required: true },
    companyName: { type: String, required: true }
});

const sellerPostModel = mongoose.model('sellerPostModel', sellerPostSchema);
module.exports = sellerPostModel;
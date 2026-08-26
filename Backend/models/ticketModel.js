const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({

    userId: {
        type: String,
        required: true
    },

    eventId: {
        type: String,
        required: true
    },

    ticketId: {
        type: String,
        unique: true,
        required: true
    },

    razorpayOrderId: {
        type: String,
        required: true
    },

    amount: {
        type: Number,
        required: true
    },

    quantity: {
        type: Number,
        default: 1
    },

    status: {
        type: String,
        default: "paid"
    },

    isUsed: {
        type: Boolean,
        default: false
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

});

const ticketModel = mongoose.model("ticketModel", ticketSchema);

module.exports = ticketModel;
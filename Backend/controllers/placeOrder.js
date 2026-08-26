const razorpay = require("../config/razorpay");
const eventModel = require("../models/sellerPostModel");
const ticketModel = require("../models/ticketModel");

const createOrder = async (req, res) => {
    try {
        const { eventId } = req.body;
        const userId = req.user.userID;

        const event = await eventModel.findById(eventId);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (event.remainingQuantity <= 0) {
            return res.status(400).json({
                message: "No seats available"
            });
        }

        const options = {
            amount: event.price * 100,
            currency: "INR",
            receipt: `event_${event._id}`,

            notes: {
                userId: userId.toString(),
                eventId: event._id.toString()
            },

            callback_url: "http://localhost:3000/payment-callback"
        };

        const order = await razorpay.orders.create(options);

        return res.status(200).json({
            success: true,
            order: order,
            key: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Order creation failed"
        });
    }
};

const paymentCallback = async (req, res) => {
    try {
        const { razorpay_order_id } = req.query;

        const order = await razorpay.orders.fetch(
            razorpay_order_id
        );

        if (order.status !== "paid") {
            return res.send("Payment was not successful");
        }

        const userId = order.notes.userId;
        const eventId = order.notes.eventId;

        const event = await eventModel.findById(eventId);

        if (!event) {
            return res.status(404).send(
                "Event not found"
            );
        }

        event.remainingQuantity -= 1;

        await event.save();

        const ticketId = `TKT-${Date.now()}`;

        const ticket = await ticketModel.create({
            userId: userId,
            eventId: eventId,
            ticketId: ticketId,
            razorpayOrderId: order.id,
            amount: order.amount / 100,
            quantity: 1,
            status: "paid",
            isUsed: false
        });

        console.log("Ticket created:", ticket);

        return res.redirect(
            "http://localhost:3000/home"
        );

    } catch (error) {
        console.log(error);

        return res.status(500).send(
            "Payment failed"
        );
    }
};

module.exports = {
    createOrder,
    paymentCallback
};
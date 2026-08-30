const ticketModel = require("../models/ticketModel.js");
const sellerPostModel = require("../models/sellerPostModel.js");

const getMyTickets = async (req, res) => {
    try {
        const userId = req.user.userID;

        const tickets = await ticketModel.find({ userId: userId });

        const eventIds = tickets.map((t) => t.eventId);

        let events = [];
        if (eventIds.length > 0) {
            events = await sellerPostModel.find({ _id: { $in: eventIds } });
        }

        const eventMap = {};
        events.forEach((event) => {
            eventMap[event._id.toString()] = event;
        });

        const result = tickets.map((ticket) => {
            const event = eventMap[ticket.eventId];
            return {
                _id: ticket._id,
                ticketId: ticket.ticketId,
                razorpayOrderId: ticket.razorpayOrderId,
                amount: ticket.amount,
                quantity: ticket.quantity,
                status: ticket.status,
                isUsed: ticket.isUsed,
                createdAt: ticket.createdAt,
                event: event ? {
                    _id: event._id,
                    images: event.images,
                    title: event.title,
                    description: event.description,
                    price: event.price,
                    location: event.location,
                    city: event.city,
                    state: event.state,
                    country: event.country,
                    timestamp: event.timestamp,
                    time: event.time,
                    companyName: event.companyName
                } : null
            };
        });

        return res.status(200).json({
            tickets: result
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Failed to load tickets"
        });
    }
};

module.exports = {
    getMyTickets
};

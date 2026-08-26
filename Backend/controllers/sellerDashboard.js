const model = require('../models/sellerPostModel');

const dashBoard = async (req, res) =>{
    const posts = await model.find({companyEmail: req.user.emailID});
    if(!posts){
        return res.status(404).json({message: "No posts found for this seller"});
    }
    let totalEvents = posts.length;
    let totalTicketsSold = 0;
    let totalRevenue = 0;
    let totalRemainingTickets = 0;

    


    for(let i=0; i<posts.length; i++){
        const post = posts[i];
        totalTicketsSold += post.totalQuantity - post.remainingQuantity;
        totalRevenue += (post.totalQuantity - post.remainingQuantity) * post.price;
        totalRemainingTickets += post.remainingQuantity;
    }
    res.status(200).json({
        totalEvents,
        totalTicketsSold,
        totalRevenue,
        totalRemainingTickets
    });
}

module.exports = {
    dashBoard
};
const express = require("express");
const connectDB = require("./config/db.js");
const registerUser = require("./controllers/registerUser.js");
const loginUser = require("./controllers/loginUser.js");
const authMiddleware = require("./middlewares/autMiddleware.js");
const registerSeller = require("./controllers/registerSeller.js");
const loginSeller = require("./controllers/loginSeller.js");
const sellerAuthMiddleware = require("./middlewares/sellerAuthMiddleware.js");
const upload = require("./middlewares/upload.js");
const { createPost } = require("./controllers/sellerPostController");
const homePage = require("./controllers/homePage.js");
const { createOrder, paymentCallback } = require("./controllers/placeOrder.js");
const { getSellersPosts } = require("./controllers/sellersPostsDash.js");
const sellerPostDetailsDash = require("./controllers/sellerPostDetailsDash.js");
const dashboard = require("./controllers/sellerDashboard.js");
const { getPosts } = require("./controllers/searchPosts.js");

const app = express();
app.use(express.json());

 connectDB();
app.get("/",(req,res)=>{
    res.send("welcomme");
})

app.post("/register", registerUser)
app.post("/login", loginUser)
app.get("/protected/user", authMiddleware, (req, res) => {
    res.send(`Welcome, user with ID: ${req.user.userID}`);
});
app.post("/registerSeller", registerSeller);
app.post("/loginSeller", loginSeller);
app.get("/protected/seller", sellerAuthMiddleware, (req, res) => {
    res.send(`Welcome, seller with company name: ${req.user.companyName}`);
});

app.post(
    "/seller/post", sellerAuthMiddleware, upload.fields([
        {
            name: "images",
            maxCount: 5
        },
        {
            name: "videos",
            maxCount: 2
        }
    ]),

    createPost
);

app.get("/home", authMiddleware, homePage);
app.post("/create-order", authMiddleware, createOrder);
app.get("/payment-callback", paymentCallback);
app.get("/seller/posts", sellerAuthMiddleware, getSellersPosts);
app.get("/seller/post/:postId", sellerAuthMiddleware, sellerPostDetailsDash.sellerPostDetails);
app.get("/seller/dashboard", sellerAuthMiddleware, dashboard.dashBoard);
app.get("/posts", getPosts);


module.exports = app; 
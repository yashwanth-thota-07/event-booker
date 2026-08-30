const express = require("express");
const connectDB = require("./config/db.js");
const registerUser = require("./controllers/registerUser.js");
const loginUser = require("./controllers/loginUser.js");
const authMiddleware = require("./middlewares/autMiddleware.js");
const registerSeller = require("./controllers/registerSeller.js");
const loginSeller = require("./controllers/loginSeller.js");
const sellerAuthMiddleware = require("./middlewares/sellerAuthMiddleware.js");
const upload = require("./middlewares/upload.js");
const { createPost, deletePost } = require("./controllers/sellerPostController");
const homePage = require("./controllers/homePage.js");
const { createOrder, verifyPayment } = require("./controllers/placeOrder.js");
const { getSellersPosts } = require("./controllers/sellersPostsDash.js");
const sellerPostDetailsDash = require("./controllers/sellerPostDetailsDash.js");
const dashboard = require("./controllers/sellerDashboard.js");
const { getPosts } = require("./controllers/searchPosts.js");
const { toggleSave, getSaved } = require("./controllers/savedController.js");
const { getMyTickets } = require("./controllers/myTickets.js");

const app = express();
app.use(express.json());
const path = require("path");
const dist = path.join(__dirname, "../Frontend/dist");

app.use((req, res, next) => {
    const isPageNav = req.method === "GET" && (req.headers.accept || "").includes("text/html");
    if (isPageNav && ["/home", "/my-tickets", "/saved", "/seller/dashboard"].includes(req.path)) {
        return res.sendFile(path.join(dist, "index.html"));
    }
    next();
});

app.use(express.static(dist));

 connectDB();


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
app.post("/verify-payment", authMiddleware, verifyPayment);
app.get("/seller/posts", sellerAuthMiddleware, getSellersPosts);
app.get("/seller/post/:postId", sellerAuthMiddleware, sellerPostDetailsDash.sellerPostDetails);
app.delete("/seller/post/:postId", sellerAuthMiddleware, deletePost);
app.get("/seller/dashboard", sellerAuthMiddleware, dashboard.dashBoard);
app.get("/posts", getPosts);
app.get("/my-tickets", authMiddleware, getMyTickets);
app.get("/saved", authMiddleware, getSaved);
app.post("/saved/toggle", authMiddleware, toggleSave);

app.use((req, res, next) => {
    if (req.method !== "GET") return res.status(404).json({ message: "Not found" });
    res.sendFile(path.join(dist, "index.html"));
});
module.exports = app; 

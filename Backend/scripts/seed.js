const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const sellerPostModel = require("../models/sellerPostModel");

const posts = [
  {
    images: ["https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1600&q=80"],
    videos: [],
    title: "Sunrise Rock Festival 2026",
    description:
      "A full-day outdoor music festival featuring indie and rock bands from across the country. Enjoy live performances, food trucks, and an electrifying sunset finale at the beachfront arena.",
    price: 1499,
    location: "Marine Drive Amphitheatre",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    time: "3:00 PM - 11:30 PM",
    totalQuantity: 300,
    remainingQuantity: 240,
    companyEmail: "events@wavelengthlive.com",
    companyName: "Wavelength Live",
  },
  {
    images: ["https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1600&q=80"],
    videos: [],
    title: "Tech Forward Summit 2026",
    description:
      "India's premier technology conference with keynotes from industry leaders, hands-on workshops, and networking tracks on AI, cloud, and product engineering.",
    price: 4999,
    location: "Nimhans Convention Centre",
    city: "Bengaluru",
    state: "Karnataka",
    country: "India",
    time: "9:00 AM - 6:00 PM",
    totalQuantity: 500,
    remainingQuantity: 460,
    companyEmail: "hello@techforward.io",
    companyName: "TechForward",
  },
  {
    images: ["https://images.unsplash.com/photo-1527224857830-43a7acc85260?auto=format&fit=crop&w=1600&q=80"],
    videos: [],
    title: "Laugh Riot Comedy Night",
    description:
      "An evening of non-stop stand-up comedy with the country's funniest comics. 18+ show with a mix of observational, storytelling, and roast-style sets.",
    price: 699,
    location: "Kingdom of Dreams",
    city: "Delhi",
    state: "Delhi",
    country: "India",
    time: "7:30 PM - 10:00 PM",
    totalQuantity: 200,
    remainingQuantity: 85,
    companyEmail: "bookings@laughriot.in",
    companyName: "Laugh Riot",
  },
  {
    images: ["https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1600&q=80"],
    videos: [],
    title: "Taste of the City Food Fest",
    description:
      "A curated food festival bringing together 60+ stalls from top restaurants, street-food legends, and dessert houses. One ticket, endless tasting.",
    price: 399,
    location: "Fort Grounds",
    city: "Pune",
    state: "Maharashtra",
    country: "India",
    time: "12:00 PM - 10:00 PM",
    totalQuantity: 800,
    remainingQuantity: 620,
    companyEmail: "events@foodiefest.in",
    companyName: "Foodie Fest Collective",
  },
  {
    images: ["https://images.unsplash.com/photo-1502904550040-7534597429ae?auto=format&fit=crop&w=1600&q=80"],
    videos: [],
    title: "Coastal City Marathon 2026",
    description:
      "A scenic full and half marathon along the coastline with race kits, hydration stations, and finisher medals. Cash prizes for top finishers.",
    price: 999,
    location: "Marina Esplanade",
    city: "Chennai",
    state: "Tamil Nadu",
    country: "India",
    time: "5:00 AM - 11:00 AM",
    totalQuantity: 1000,
    remainingQuantity: 940,
    companyEmail: "run@coastalmarathon.in",
    companyName: "Coastal Sports",
  },
  {
    images: ["https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1600&q=80"],
    videos: [],
    title: "Modern Art Exhibition",
    description:
      "Contemporary works from emerging Indian artists across paintings, sculpture, and digital media. Guided tours and artist meet-and-greet sessions.",
    price: 299,
    location: "Victoria Memorial Galleries",
    city: "Kolkata",
    state: "West Bengal",
    country: "India",
    time: "11:00 AM - 7:00 PM",
    totalQuantity: 150,
    remainingQuantity: 150,
    companyEmail: "info@moderncanvas.in",
    companyName: "Modern Canvas",
  },
  {
    images: ["https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1600&q=80"],
    videos: [],
    title: "Design & Build Workshop",
    description:
      "A hands-on workshop on product design, prototyping, and no-code building. Bring your laptop and leave with a working MVP of your idea.",
    price: 1999,
    location: "Tech Park Auditorium",
    city: "Hyderabad",
    state: "Telangana",
    country: "India",
    time: "10:00 AM - 5:00 PM",
    totalQuantity: 120,
    remainingQuantity: 72,
    companyEmail: "learn@buildhub.dev",
    companyName: "BuildHub",
  },
  {
    images: ["https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=80"],
    videos: [],
    title: "Startup Networking Mixer",
    description:
      "An evening mixer for founders, investors, and builders. Speed-networking, live demos, and pitch practice rounds with real investor feedback.",
    price: 599,
    location: "Bandra Pinnacle Lounge",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    time: "6:00 PM - 9:30 PM",
    totalQuantity: 250,
    remainingQuantity: 200,
    companyEmail: "apply@foundersmix.in",
    companyName: "Founders Mix",
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    await sellerPostModel.deleteMany({});
    console.log(`Cleared previous posts (${(await sellerPostModel.countDocuments({}))} remaining)`);

    const inserted = await sellerPostModel.insertMany(posts);
    console.log(`Seeded ${inserted.length} dummy events`);
  } catch (error) {
    console.error("Seed failed:", error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

seed();

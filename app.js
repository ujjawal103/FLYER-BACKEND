const dotenv = require("dotenv")
dotenv.config();
const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors")
const connectToMongo = require("./db/db");
const userRoutes = require("./routes/user.routes");
const pilotRoutes = require("./routes/pilot.routes");
const mapsRoutes = require("./routes/maps.route");
const rideRoutes = require("./routes/ride.routes");

connectToMongo();


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended : true}));
app.use(cookieParser());

app.get("/" , (req,res) =>{
    res.send("hello world");
})






app.use("/users" , userRoutes);
app.use("/pilots" , pilotRoutes);
app.use("/maps" , mapsRoutes);
app.use("/rides" , rideRoutes);

module.exports = app;
const rideService = require("../services/ride.service");
const mapService = require("../services/maps.service");
const { sendMessageToSocket } = require("../socket");
const { validationResult } = require("express-validator");
const userModel = require("../models/user.model");
const rideModel = require("../models/ride.model");

module.exports.createRide = async(req , res) =>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({ errors : errors.array() });
    }

    const { pickup , destination , aerialVehicleType , fare} = req.body;

    

    try{

        const existingRide = await rideModel.findOne({ user: req.user._id, status: { $in: ['pending', 'accepted', 'ongoing'] } });
        if (existingRide) {
            // console.log("existing ride exist");
            return res.status(409).json({ message: "You already have a ride in progress." });
        }


        const ride = await rideService.createRide({user : req.user._id , pickup , destination , aerialVehicleType , fare});
        

        const pickupCoordinates = await mapService.getLocationCoordinate(pickup);
        

        const pilotsInRadius = await mapService.getPilotsInTheRadius(pickupCoordinates.ltd, pickupCoordinates.lang, 20); // 20 km radius

        const currUser = await userModel.findById(ride.user).select("-password -__v -createdAt -updatedAt");
        const username = currUser.fullName;


        // console.log("Current User:", currUser);
        // console.log("Pickup Coordinates:", pickupCoordinates);
        // console.log("Pilots in Radius:", pilotsInRadius);

        if(pilotsInRadius.length > 0) {
            pilotsInRadius.map((pilot) => {


                // console.log("Pilot found:", pilot.fullName, "Socket ID:", pilot.socketId);

                if(pilot.status === "active" && pilot.aerialVehicle.aerialVehicleType === aerialVehicleType) {
                    sendMessageToSocket(pilot.socketId, {
                        event : "new-ride",
                        data : ride,
                        rideBy : username
                    });


                    // console.log("Sending new ride event to pilot:", ride);
                }
            });

        }

        return res.status(201).json(ride);

    }catch(err){
        return res.status(400).json({message : err.message });
    }
};


module.exports.getFair = async (req,res) =>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({ errors : errors.array() });
    }

    const { pickup , destination} = req.query;
    

    try{
        const fare = await rideService.getFare(pickup , destination);
        return res.status(200).json(fare);
    }catch(err){
        return res.status(500).json({ message : err.message });
    }
}




module.exports.confirmRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.body;

    try {
        const ride = await rideService.confirmRide(rideId, req.pilot._id);
        //  console.log("Ride confirmed:", ride);                                 //check here

        sendMessageToSocket(ride.user.socketId, {
            event: "ride-confirmed",
            data: ride
        });


       



        //telling others that ride is confirmed now
        const pickupCoordinates = await mapService.getLocationCoordinate(ride.pickup);

        const pilotsInRadius = await mapService.getPilotsInTheRadius(
            pickupCoordinates.ltd,
            pickupCoordinates.lang,
            20 // 20 km radius
        );

        if (pilotsInRadius.length > 0) {
            pilotsInRadius.map((pilot) => {
                sendMessageToSocket(pilot.socketId, {
                    event : "remove-ride",   
                    data : ride._id,       
                });

                // console.log("Sent remove ride event to pilot:", ride._id);
            });
        }


        return res.status(200).json(ride);            //otp not sent ---- why?
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};



module.exports.startRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId, otp } = req.query;

    try {
        const ride = await rideService.startRide(rideId, otp);

        sendMessageToSocket(ride.user.socketId, {
            event: "ride-started",
            data: ride
        });

        return res.status(200).json(ride);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};


module.exports.endRide = async(req,res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.body;

    try {
        const ride = await rideService.endRide({ rideId , pilotId : req.pilot._id });

        sendMessageToSocket(ride.user.socketId, {
            event: "ride-ended",
            data: ride
        });

        return res.status(200).json(ride);
    } catch (err) {
        console.error("Error ending ride:", err);
        return res.status(500).json({ message: err.message });
    }
}

module.exports.cancelRideByPilot = async(req , res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.query;

    try {
        const ride = await rideService.cancelRideByPilot(rideId, req.pilot._id);
        sendMessageToSocket(ride.user.socketId, {
            event: "ride-cancelled-by-pilot",
            data: ride
        });

        return res.status(200).json(ride);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};


module.exports.cancelRideByUser = async(req , res) => {
    // console.log("Request to cancel ride by user received");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.query;
    // console.log("Ride ID to cancel:", rideId);

    try {
        const ride = await rideService.cancelRideByUser(rideId, req.user._id);
            // console.log("Ride cancelled by user:", ride);
        sendMessageToSocket(ride.pilot.socketId, {
            event: "ride-cancelled-by-user",
            data: ride
        });

        return res.status(200).json(ride);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};














module.exports.getPilotCurrRide = async(req , res) => {
    const pilotId = req.pilot._id;

    try {
        const ride = await rideService.getPilotCurrentRide(pilotId);
        return res.status(200).json(ride);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}


module.exports.getUserCurrRide = async(req , res) => {
    const userId = req.user._id;

    try {
        const ride = await rideService.getUserCurrentRide(userId);
        return res.status(200).json(ride);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}


module.exports.getAllRideOfAUser = async(req , res) => {
    const userId = req.user._id;
    // console.log("Fetching all rides for user ID:", userId);

    try {
        const rides = await rideService.getAllRidesOfAUser(userId);
        // console.log("Rides fetched for user:", rides);
        return res.status(200).json(rides);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}


module.exports.getAllRideOfAPilot = async(req , res) => {
    const pilotId = req.pilot._id;
    // console.log("Fetching all rides for pilot ID:", pilotId);

    try {
        const rides = await rideService.getAllRidesOfAPilot(pilotId);
        // console.log("Rides fetched for pilot:", rides);
        return res.status(200).json(rides);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

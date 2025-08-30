const rideModel = require("../models/ride.model");
const mapService = require("./maps.service");
const crypto = require("crypto");
const pilotModel = require("../models/pilot.model");


async function getFare(pickup, destination) {
  if (!pickup || !destination) {
    throw new Error("pickup and destination are required");
  }

  const distanceAndTime = await mapService.getDistanceTime(pickup, destination);
  const distanceInKm = distanceAndTime.distanceInMeter / 1000;
  const timeInMinutes = distanceAndTime.durationInSeconds / 60;


  const FairAirPod = {
    baseFare : 20,
    perKilometer : 10,
    perMinute : 0.5
  }
  const FairAirCab = {
    baseFare : 20,
    perKilometer : 15,
    perMinute : 0.5
  }
  

  const FareDrone = {
    baseFare : 10,
    perKilometer : 4,
    perMinute : 0.3
  }



  const airTaxiFare2person =
    FairAirPod.baseFare+
    FairAirPod.perKilometer * distanceInKm + 
    FairAirPod.perMinute * timeInMinutes;

  const airTaxiFare4person =
    FairAirCab.baseFare+
    FairAirCab.perKilometer * distanceInKm + 
    FairAirCab.perMinute * timeInMinutes;
  
  const droneFare =
    FareDrone.baseFare + 
    FareDrone.perKilometer * distanceInKm + 
    FareDrone.perMinute * timeInMinutes; 

  return {
    airTaxi: {
      airPod : Math.round(airTaxiFare2person),
      airCab : Math.round(airTaxiFare4person),
    },
    drone: Math.round(droneFare),
  };
}
module.exports.getFare = getFare;


function getOtp(length){
   const otp = crypto.randomInt(Math.pow(10 , length - 1) , Math.pow(10 , length)).toString(); //for secure otherwise you can use math.random();
   return otp;
}

module.exports.createRide = async ({user , pickup , destination , aerialVehicleType , fare}) =>{
 if(!user || !pickup || !destination || !aerialVehicleType){
    throw new Error("All fields are required");
 }

//  const fare = await getFare(pickup , destination);

 const ride = await rideModel.create({
    user , 
    pickup ,
    destination ,
    otp : getOtp(4),
    // fare : fare.airTaxi[aerialVehicleType],      //accessing object with its key
    aerialVehicleType,
    fare : fare,
 })

 return ride;
}


module.exports.confirmRide = async (rideId, pilotId) => {
    if (!rideId || !pilotId) {
        throw new Error("Ride ID and Pilot ID are required");
    }

    const ride = await rideModel.findById(rideId).select('+otp').populate("pilot").select("-password -_v");
    if (!ride) {
        throw new Error("Ride not found");
    }

    if(ride.status !== "pending") {
        throw new Error("Ride accepted by others");
    }

    ride.pilot = pilotId;           //updating ride
    ride.status = "accepted";
    await ride.save();


    //updating pilot status
    const pilot = await pilotModel.findById(pilotId);
    if (!pilot) {
        throw new Error("Pilot not found");
    }

    pilot.status = "busy";
    await pilot.save();

     const rideWithUserAndPilot = await ride.populate([
        { path: "user", select: "-password -__v" },
        { path: "pilot", select: "-password -__v" }
    ]);


    return rideWithUserAndPilot;
};


module.exports.startRide = async (rideId, otp) => {
    if (!rideId || !otp) {
        throw new Error("Ride ID and OTP are required");
    }

    const ride = await rideModel.findById(rideId).select('+otp');
    if (!ride) {
        throw new Error("Ride not found");
    }

    if (ride.otp !== otp) {
        throw new Error("Invalid OTP");
    }

    if(ride.otp === otp) {
        ride.status = "ongoing";
        await ride.save();
    }else {
      throw new Error("Wrong OTP Entered");
    }

   const rideWithUserAndPilot = await rideModel.populate(ride, { path: "user", select: "-password -__v" });
    await rideModel.populate(rideWithUserAndPilot, { path: "pilot", select: "-password -__v -status" });

    return rideWithUserAndPilot;
};



module.exports.endRide = async({rideId , pilotId}) => {
  if (!rideId) {
      throw new Error("Ride ID is required");
  }

  const ride = await rideModel.findById(rideId).select("+otp").populate("user").select("-password -__v").populate("pilot").select("-password -__v");
  if (!ride) {
      throw new Error("Ride not found");
  }
  

  if(ride.pilot._id.toString() !== pilotId.toString()) {
      throw new Error("You are not authorized to end this ride");
  }

  ride.status = "completed";
  await ride.save();

  const pilot = await pilotModel.findById(pilotId);
  if (!pilot) {
        throw new Error("Pilot not found");
  }

  pilot.status = "active";
  await pilot.save();

  // const rideWithUserAndPilot = await rideModel.populate(ride, { path: "user", select: "-password -__v" });
  // await rideModel.populate(rideWithUserAndPilot, { path: "pilot", select: "-password -__v -status" });

  return ride;
}

module.exports.cancelRideByPilot = async(rideId, pilotId) => {
    if (!rideId || !pilotId) {
        throw new Error("Ride ID and Pilot ID are required");
    }

    const ride = await rideModel.findById(rideId).populate("user").select("-password -__v").populate("pilot").select("-password -__v");
    if (!ride) {
        throw new Error("Ride not found");
    }

    if (ride.pilot._id.toString() !== pilotId.toString()) {
        throw new Error("You are not authorized to cancel this ride");
    }

    ride.status = "cancelled";
    await ride.save();


    const pilot = await pilotModel.findById(pilotId);
    if (!pilot) {
          throw new Error("Pilot not found");
    }

    pilot.status = "active";
    await pilot.save();

    return ride;
};

module.exports.cancelRideByUser = async(rideId, userId) => {
    if (!rideId || !userId) {
        throw new Error("Ride ID and user ID are required");
    }

    const ride = await rideModel.findById(rideId).populate("user").select("-password -__v").populate("pilot").select("-password -__v");
    if (!ride) {
        throw new Error("Ride not found");
    }

    if (ride.user._id.toString() !== userId.toString()) {
        throw new Error("You are not authorized to cancel this ride");
    }

    ride.status = "cancelled";
    await ride.save();

    const pilot = await pilotModel.findById(ride.pilot._id);
    if (!pilot) {
          throw new Error("Pilot not found");
    }

    pilot.status = "active";
    await pilot.save();

    return ride;
};










module.exports.getPilotCurrentRide = async(pilotId) => {
  if(!pilotId){
    throw new Error("Invalid Pilot Details");
  }

  const ride = await rideModel.findOne({ pilot: pilotId, status: "ongoing" }).populate("user", "-password -__v").populate("pilot", "-password -__v ");
  
  if (ride) {
      const pilot = await pilotModel.findById(pilotId);
      pilot.status = "busy";
      await pilot.save();
      return ride
  }else{
    return {};
  }
}


module.exports.getUserCurrentRide = async(userId) => {
  if(!userId){
    throw new Error("Invalid User Details");
  }

  const ride = await rideModel.findOne({ user: userId, status: "ongoing" }).populate("user", "-password -__v").populate("pilot", "-password -__v ");
  if (ride) {
      return ride
  }else{
    return {};
  }
}


module.exports.getAllRidesOfAUser = async(userId) => {
  if(!userId){
    throw new Error("Invalid User Details");
  }
  try {
    await rideModel.updateMany(
      { user: userId, status: "pending" },
      { $set: { status: "cancelled" } }
    );

    const allRidesByUser = await rideModel
      .find({ user: userId })
      .select("+otp")
      .sort({ _id: -1 })
      .populate("user", "-password -__v")
      .populate("pilot", "-password -__v -status");

    return allRidesByUser;

  } catch (err) {
    throw new Error("Error fetching rides");
  }
}



module.exports.getAllRidesOfAPilot = async(pilotId) => {
  if(!pilotId){
    throw new Error("Invalid Pilot Details");
  }
  try {
    await rideModel.updateMany(
      { pilot: pilotId, status: "pending" },
      { $set: { status: "cancelled" } }
    );

    const allRidesByPilot = await rideModel
      .find({ pilot: pilotId })
      .select("+otp")
      .sort({ _id: -1 })
      .populate("user", "-password -__v")
      .populate("pilot", "-password -__v -status");

    return allRidesByPilot;

  } catch (err) {
    throw new Error("Error fetching rides");
  }
}

const pilotModel = require('../models/pilot.model');
const { validationResult } = require('express-validator');
const pilotServices = require('../services/pilot.service');
const blacklistToken = require('../models/blacklistToken.model');

module.exports.registerPilot = async (req, res , next) => {
   const errors = validationResult(req);
   if(!errors.isEmpty()) {
       return res.status(400).json({ errors: errors.array() });
   }

   const { fullName, email, password, aerialVehicle} = req.body;

//    const isPilotExists = await pilotModel.findOne({ email });
//    if(isPilotExists) {
//        return res.status(400).json({ message: "Pilot already exists" });
//    }

   const hashedPassword = await pilotModel.hashedPassword(password);

   const pilot = await pilotServices.createPilot({
         firstName: fullName.firstName,
         lastName: fullName.lastName,
         email,
         password: hashedPassword,
         color : aerialVehicle.color,
         plate : aerialVehicle.plate,   
         capacity : aerialVehicle.capacity,
         aerialVehicleType : aerialVehicle.aerialVehicleType,
         status : "active"
   });


    const token = pilot.generateAuthToken();

    res.status(201).json({ token, pilot });

}



module.exports.loginPilot = async (req, res, next) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;
    const pilot = await pilotModel.findOne({ email }).select("+password");
    if(!pilot) {
        return res.status(401).json({ message: "Invalid Email or Password" });
    }

    const isMatchPassword = await pilot.comparePassword(password);
    if(!isMatchPassword) {
        return res.status(401).json({ message: "Invalid Email or Password" });
    }

    pilot.status = "active";
    await pilot.save();

    const token = pilot.generateAuthToken();
    res.cookie("token", token);
    res.status(200).json({ token, pilot });
}



module.exports.getPilotProfile = async (req, res, next) => {
    res.status(200).json({ pilot: req.pilot });
}



module.exports.logoutPilot = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

    const pilot = await pilotModel.findById(req.pilot._id);
    if (!pilot) {
        return res.status(401).json({ message: "Unauthorized access" });
    }
    pilot.status = "inactive";
    await pilot.save();

    if(!token) {
        return res.status(401).json({ message: "Unauthorized access" });
    }
    // Add token to blacklist
    await blacklistToken.create({ token });
    
    res.clearCookie("token");
    res.status(200).json({ message: "Pilot logged out successfully" });
}
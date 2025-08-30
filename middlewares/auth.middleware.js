const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const { json } = require("express");
const jwt = require("jsonwebtoken");
const blacklistToken = require("../models/blacklistToken.model");
const pilotModel = require("../models/pilot.model");

module.exports.authUser = async (req , res , next) =>{
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];    //? means if it is undefined then it will not throw error otherwise we can't use split()here.
    if(!token){
        res.status(401).json({message : "Unathorized access"});
        return;
    }


    const isBlackListedToken = await blacklistToken.findOne({ token : token })
    if(isBlackListedToken){
        return res.status(401).json({message : "Unathorized access"});
    }

    //verify the token ---> decode the token
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);      //it return the data that is pushed at login/register time ----> _id
        const user = await userModel.findById(decoded._id);
        if(!user){
            res.status(401).json({message : "Unathorized access"});
            return;
        }
        req.user = user; //now we can access user in any controller / route
        return next();
    }catch(err){
        //  console.log("error in auth")
         return res.status(401).json({message : "Unathorized access"});
    }
}



module.exports.authPilot = async (req , res , next) =>{
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
    if(!token){
        res.status(401).json({message : "Unathorized access"});
        return;
    }

    const isBlackListedToken = await blacklistToken.findOne({ token : token })
    if(isBlackListedToken){
        return res.status(401).json({message : "Unathorized access"});
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const pilot = await pilotModel.findById(decoded._id);
        if(!pilot){
            res.status(401).json({message : "Unathorized access"});
            return;
        }
        
        req.pilot = pilot; //now we can access pilot in any controller / route
        return next();
    }catch(err){
        //  console.log("error in pilot auth")
         return res.status(401).json({message : "Unathorized access"});
    }
}
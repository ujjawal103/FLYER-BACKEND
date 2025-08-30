const userModel = require("../models/user.model")
const blacklistTokenModel = require("../models/blacklistToken.model")
const userServices = require("../services/user.service")
const {validationResult} = require("express-validator")




module.exports.registerUser = async (req,res,next) =>{

    const errors = validationResult(req);                         //returns all errors if occur in validation
    if(!errors.isEmpty()){
         res.status(400).json({errors : errors.array()}) ;
    }

    const {fullName, email , password} = req.body;

    const isUserExists = await userModel.findOne({email});
    if(isUserExists){
        return res.status(400).json({message : "User already exists"});
    }

    const hashedPassword = await userModel.hashedPassword(password);        //static method so can be used with model directly

    const user = await userServices.createUser({
        firstName : fullName.firstName,
        lastName : fullName.lastName,
        email,
        password : hashedPassword
    })

    const token = user.generateAuthToken();          //each user has now that method ----- coz not a static method
    res.status(201).json({token , user});
}


module.exports.loginUser = async (req,res,next) =>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({errors : errors.array()});
    }
    const {email , password} = req.body;
    const user = await userModel.findOne({email}).select("+password"); //forcefully password retrieved
    if(!user){
        return res.status(401).json({message : "Invalid Email or Password"});
    }
    const isMatchPassword = await user.comparePassword(password);
    if(!isMatchPassword){
        return res.status(401).json({message : "Invalid Email or Password"});
    }
    const token = user.generateAuthToken();
    res.cookie("token" , token);
    res.status(200).json({token , user});
}


module.exports.getUserProfile = async (req,res , next) =>{
    res.status(200).json({user : req.user});
}



module.exports.logoutUser = async (req,res , next) =>{
     const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
    if(!token){
        return res.status(401).json({message : "Unauthorized access"});
    }
    // Add token to blacklist
    await blacklistTokenModel.create({token});
    res.clearCookie("token");
    res.status(200).json({message : "Logged out successfully"});
}
const mongoose = require('mongoose');


const rideSchema = new mongoose.Schema({
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },

    pilot : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Pilot",
    },

    pickup : {
        type : String,
        required : true
    },

    destination : {
        type : String,
        required : true,
    },

    fare : {
        type : Number,
        required : true,
    },
    aerialVehicleType : {
        type : String,
        enum : ['drone', "airPod" , "airCab"],
        required : true
    },
    status : {
        type : String,
        enum : ["pending" , "accepted" , "ongoing" , "completed" , "cancelled"],
        default : "pending"
        
    },

    duration : {
        type : Number,      //in seconds
    },

    distance : {
        type : Number            //in meter
    },
    paymentId : {
        type : String,
    },
    
    orderId : {
        type : String,
    },

    signature : {
        type : String,
    },
    otp : {
        type : String,
        select : false,
        required : true
    }

})



module.exports = mongoose.model("ride" , rideSchema);
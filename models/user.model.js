const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema({
    fullName : {
        firstName : {
        type : String,
        required : true,
        minLength : [3 , "First name should be atleast of 3 characters"]
        },
        
        lastName : {
        type : String,
        minLength : [3 , "Last name should be atleast of 3 characters"]
        }
    },
    email : {
        type : String,
        required : true,
        unique : true,
        minLength : [5 , "Email should be atleast of 5 characters"]
    },
    password : {
        type : String,
        required : true,
        select : false,         //now if we retrieve a user then it will retrieve it without password.
    },

    socketId : {
        type : String,
    },
})


userSchema.methods.generateAuthToken = function(){
    const token = jwt.sign({_id : this._id} , process.env.JWT_SECRET , {expiresIn : "24h"});
    return token;
}

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password , this.password);
}


userSchema.statics.hashedPassword = async function(password) {
    return await bcrypt.hash(password , 10);
}


const userModel = mongoose.model("User" , userSchema);

module.exports = userModel;
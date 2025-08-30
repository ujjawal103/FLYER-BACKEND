const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const schema = mongoose.Schema


const pilotSchema = new schema({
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
        lowercase: true,
        trim: true,
        minLength : [5 , "Email should be atleast of 5 characters"],
        match : [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    password : {
            type : String,
            required : true,
            select : false,         //now if we retrieve a pilot then it will retrieve it without password.
            minLength: [6, 'Password should be at least 6 characters long']
    },
    socketId : {
        type : String,
    },
    status : {
        type: String,
        enum: ['active', 'busy', 'inactive'],
        default: 'inactive'
    },

    aerialVehicle : {
        color : {
            type: String,
            required: true,
            minLength : [3 , "Color should be atleast of 3 characters"]
        },
        plate : {        //identifier for the aerial vehicle
            type: String,
            required: true,
            unique: true,
            minLength : [3 , "Plate should be atleast of 3 characters"]
        },

        capacity : {
            type: Number,
            required: true,
            min: [1, 'Capacity must be at least 1']
        },
        aerialVehicleType : {
            type: String,
            required: true,
            enum: ['drone', "airPod" , "airCab"],
            default: 'airTaxi'
        }
   },
  
   location: {
       lang : {
            type: Number,
       },
       ltd : {
            type: Number,
       }
    }




})


pilotSchema.methods.generateAuthToken = function() {
    const token = jwt.sign({ _id: this._id }, process.env.JWT_SECRET, { expiresIn: "24h" });
    return token;
}
pilotSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
}
pilotSchema.statics.hashedPassword = async function(password) {
    return await bcrypt.hash(password, 10);
}

const pilotModel = mongoose.model("Pilot", pilotSchema);


module.exports = pilotModel;
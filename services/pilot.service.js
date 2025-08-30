const pilotModel = require('../models/pilot.model');

const createPilot = async ({ firstName , lastName, email, password , color , plate , capacity , aerialVehicleType}) => {
     if(!firstName || !email || !password || !color || !plate || !capacity || !aerialVehicleType) {
        throw new Error("All fields are required");
    }
    try {
        const newPilot = new pilotModel({
            fullName: {
                firstName,
                lastName
            },
            email,
            password,
            aerialVehicle: {
                color,
                plate,
                capacity,
                aerialVehicleType
            },
            status : "active"
        });
        await newPilot.save();
        return newPilot;
    } catch (error) {
        throw error;
    }
};

module.exports = {createPilot};

const express = require("express");
const router = express.Router();
const {body , query} = require("express-validator");
const rideController = require("../controllers/ride.controller");
const authMiddleware = require("../middlewares/auth.middleware")


router.post("/create" ,
    authMiddleware.authUser,
    body("pickup").isString().isLength({min : 3}).withMessage("Invalid pickup address"),
    body("destination").isString().isLength({min : 3}).withMessage("Invalid destination address"),
    body("aerialVehicleType").isString().isIn(['drone', "airPod" , "airCab"]).withMessage("Invalid AerialVehicle"),
    body("fare").isNumeric().withMessage("Invalid fare"),
    rideController.createRide
)


router.get("/get-fair" , 
    authMiddleware.authUser,
    query("pickup").isString().isLength({min : 3}).withMessage("Invalid pickup address"),
    query("destination").isString().isLength({min : 3}).withMessage("Invalid destination address"),
    rideController.getFair
)


router.post("/confirm-ride", 
    authMiddleware.authPilot,
    body("rideId").isString().isMongoId().withMessage("Invalid ride ID"),
    rideController.confirmRide
);


router.get("/start-ride" , 
    authMiddleware.authPilot,
    query("rideId").isString().isMongoId().withMessage("Invalid ride ID"),
    query("otp").isString().isLength({min : 4, max : 4}).withMessage("Invalid OTP"),
    rideController.startRide
);

router.post("/end-ride" , 
    authMiddleware.authPilot,
    body("rideId").isString().isMongoId().withMessage("Invalid ride ID"),
    rideController.endRide

)


router.get("/cancel-pilot-ride", 
    authMiddleware.authPilot,
    query("rideId").isString().isMongoId().withMessage("Invalid ride ID"),
    rideController.cancelRideByPilot
);
router.get("/cancel-user-ride", 
    authMiddleware.authUser,
    query("rideId").isString().isMongoId().withMessage("Invalid ride ID"),
    rideController.cancelRideByUser
);





router.get("/get-pilot-ride" , 
    authMiddleware.authPilot,
    rideController.getPilotCurrRide
)

router.get("/get-user-ride" , 
    authMiddleware.authUser,
    rideController.getUserCurrRide
)




router.get("/get-user-allride" , 
    authMiddleware.authUser,
    rideController.getAllRideOfAUser
)

router.get("/get-pilot-allride" , 
    authMiddleware.authPilot,
    rideController.getAllRideOfAPilot
)

module.exports = router;
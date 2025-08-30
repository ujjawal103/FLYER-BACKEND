const pilotController = require('../controllers/pilot.controller');
const express = require('express');
const router = express.Router();
const {body} = require('express-validator');
const authMiddleware = require('../middlewares/auth.middleware');

// Pilot registration route
router.post('/register',
    [
    body('fullName.firstName').notEmpty().withMessage('First name is required'),
    body('fullName.lastName').optional().isLength({ min: 3 }).withMessage('Last name should be at least 3 characters long'),
    body('email').isEmail().withMessage('Please enter a valid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password should be at least 6 characters long'),
    body('aerialVehicle.color').notEmpty().withMessage('Color is required'),
    body('aerialVehicle.plate').notEmpty().withMessage('Plate is required'),
    body('aerialVehicle.capacity').isInt({ gt: 0 }).withMessage('Capacity must be a positive integer')
    ] ,
    pilotController.registerPilot);




router.post('/login',
    [
        body('email').isEmail().withMessage('Invalid Email'),
        body('password').isLength({ min: 6 }).withMessage('Password should be at least 6 characters long')
    ],
    pilotController.loginPilot
);    


router.get("/profile", 
    authMiddleware.authPilot, 
    pilotController.getPilotProfile
)


router.get('/logout',
    authMiddleware.authPilot,
    pilotController.logoutPilot
);








module.exports = router;
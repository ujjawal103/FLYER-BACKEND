const { Server } = require("socket.io");
const userModel = require("./models/user.model");
const pilotModel = require("./models/pilot.model");

let io = null;



function initializeSocket(server) {
    io = new Server(server, {
        cors: {
            origin: "*", 
            methods: ["GET", "POST"]
        }
    });

    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.id}`);

        
        
        socket.on("join", async (data) => {
            const { userId , userType } = data;
            if (userType === "user") {
                const user = await userModel.findByIdAndUpdate(userId, { socketId: socket.id }, { new: true });
                // if (user) {     
                //      console.log(`User ${user.fullName} joined with socket ID: ${socket.id}`);
                // }
            } else if (userType === "pilot") {
                const pilot = await pilotModel.findByIdAndUpdate(userId, { socketId: socket.id }, { new: true });
                // if (pilot) {
                //      console.log(`Pilot ${pilot.fullName} joined with socket ID: ${socket.id}`);
                // }
            }
        });





        socket.on("update-pilot-location", async (data) => {
            const { pilotId, location } = data;
            
            if(!location || !location.ltd || !location.lang) {
                socket.emit("error", { message: "Invalid location data" });
                return;
            }

            const updatedPilot = await pilotModel.findByIdAndUpdate(
                pilotId,
                { location: { lang: location.lang , ltd: location.ltd } },
                { new: true }
            );
            // if (updatedPilot) {
            //     console.log(`Pilot ${updatedPilot.fullName} location updated to:`, updatedPilot.location);
            // }
        });



        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${socket.id}`);
        });
    });
}



function sendMessageToSocket( socketId , messageobj) {
    
    if (!io) {
        throw new Error("Socket.io not initialized");
    }
    if (socketId) {
        io.to(socketId).emit(messageobj.event, messageobj.data , messageobj.rideBy); // send to specific socket
        // console.log(`Message sent to socket ${socketId}:`, messageobj);
    }
}



module.exports = {
    initializeSocket,
    sendMessageToSocket
};
const axios = require("axios");
const pilotModel = require("../models/pilot.model");

//google wala hai ye
// module.exports.getLocationCoordinate = async (address) =>{
//   const apiKey = process.env.GOOGLE_MAPS_API;
//   console.log("API Key:", apiKey);

//   const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;

//   try{
//     const response = await axios.get(url);


//     console.log(JSON.stringify(response.data, null, 2));



//     if(response.data.status === "OK"){
//         const location = response.data.results[0].geometry.location;
//         return {
//             ltd : location.lat,
//             lang : location.lng,
//         }
//     }else{
//         throw new Error("Unable to fetch coordinates");
//     }
//   }catch (err){
//     console.log(err);
//     throw err;
//   }
// }





module.exports.getLocationCoordinate = async (address) =>{
  const apiKey = process.env.OPENCAGE_GEOCODING_API;
  

  const url = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(address)}&key=${apiKey}`;
  

  try{
    const response = await axios.get(url);


    



    if(response.data.status.message === "OK" && response.data.status.code === 200 &&
  Array.isArray(response.data.results) &&
  response.data.results.length > 0 &&
  response.data.results[0].geometry){
        const location = response.data.results[0].geometry;
        // console.log((response.data.results[0].geometry) , response.data.status.message , location );
        return {
            ltd : location.lat,
            lang : location.lng,
        }
    }else{
        throw new Error("Unable to fetch coordinates");
    }
  }catch (err){
    // console.log(err);
    throw err;
  }
}



module.exports.getDistanceTime =  async( origin , destination) =>{
  if(!origin || !destination){
    throw new Error("Origin and destination are required");
  }
 
  // console.log(origin , destination);
  const apiKey = process.env.OPEN_ROUTE_SERVICE_API_KEY;

  try{

    const originCoords = await module.exports.getLocationCoordinate(origin);
    const destinationCoords = await module.exports.getLocationCoordinate(destination);

    const start = `${originCoords.lang},${originCoords.ltd}`;
    const end = `${destinationCoords.lang},${destinationCoords.ltd}`;



    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${apiKey}&start=${start}&end=${end}`;
    const response = await axios.get(url);

    if (response.data?.features?.length > 0) {
      const route = response.data.features[0].properties.segments[0];   //return distance---> meter , duration --> seconds

          // Distance formatting
          let distanceStr = '';
          if (route.distance < 1000) {
            distanceStr = `${Math.round(route.distance)} m`;
          } else {
            distanceStr = `${(route.distance / 1000).toFixed(2)} km`;
          }

          // Duration formatting
          const totalSeconds = route.duration;
          const days = Math.floor(totalSeconds / (60 * 60 * 24));
          const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / 3600);
          const minutes = Math.floor((totalSeconds % 3600) / 60);

          let durationStr = '';
          if (days > 0) durationStr += `${days} day `;
          if (hours > 0) durationStr += `${hours} hr `;
          if (minutes >= 0) durationStr += `${minutes} min`;

          return {
            distance: distanceStr,
            distanceInMeter : route.distance,
            duration: durationStr.trim(),
            durationInSeconds : route.duration,
          };


    } else {
      throw new Error("No route data found");
    }

  }catch (err){
    throw new Error("Something went wrong!")
  }
}



module.exports.getSuggestions = async (input) => {
  if (!input) {
    throw new Error("query is required");
  }

  const apiKey = process.env.OPENCAGE_GEOCODING_API;  
  const url = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(input)}&key=${apiKey}&limit=5`;

  try {
    const response = await axios.get(url);
    
    if (response.data && response.data.results && response.data.results.length > 0) {
      // Map the formatted names only
      return response.data.results.map(result => result.formatted);
    } else {
      throw new Error("No suggestions found");
    }
  } catch (err) {
    console.error("Error fetching suggestions:", err.message);
    throw err;
  }
};



module.exports.getPilotsInTheRadius = async (ltd, lang, radius) => {
  if (!ltd || !lang || !radius) {
    throw new Error("Latitude, Longitude and radius are required");
  }

  try {
    const pilots = await pilotModel.find({
      location: {
        $geoWithin: {
          $centerSphere: [[lang, ltd], radius / 6378.1] // radius in km
        }
      }
    });

    return pilots;
  } catch (err) {
    console.error("Error fetching pilots in locations:", err.message);
    throw err;
  }
}









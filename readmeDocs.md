# User Registration API

This document explains how a user is created during registration in the backend.

## Endpoint

`POST /users/register`

## Request Body

Send a JSON object with the following structure:

```json
{
  "fullName": {
    "firstName": "John",
    "lastName": "Doe"
  },
  "email": "john.doe@example.com",
  "password": "yourpassword"
}
```

### Validation Rules

- `email`: Must be a valid email address.
- `fullName.firstName`: Minimum 3 characters.
- `password`: Minimum 6 characters.

## Example Request

```sh
curl -X POST http://localhost:4000/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": { "firstName": "Alice", "lastName": "Smith" },
    "email": "alice.smith@example.com",
    "password": "securePass123"
  }'
```

## Example Successful Response

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null,
    "__v": 0
  }
}
```

## Error Response Example

```json
{
  "errors": [
    {
      "msg": "Invalid Email",
      "param": "email",
      "location": "body"
    }
  ]
}
```

# User Login API

This endpoint allows an existing user to log in and receive an authentication token.

## Endpoint

`POST /users/login`

## Request Body

```json
{
  "email": "john.doe@example.com",
  "password": "yourpassword"
}
```

### Validation Rules

- `email`: Must be a valid email address.
- `password`: Minimum 6 characters.

## Example Request

```sh
curl -X POST http://localhost:4000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice.smith@example.com",
    "password": "securePass123"
  }'
```

## Example Successful Response

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null,
    "__v": 0
  }
}
```

## Error Response Example

```json
{
  "errors": [
    {
      "msg": "Invalid Email",
      "param": "email",
      "location": "body"
    }
  ]
}
```
or
```json
{
  "message": "Invalid Email or Password"
}
```

# User Profile API

This endpoint returns the profile of the authenticated user.

## Endpoint

`GET /users/profile`

## Headers

- `Authorization: Bearer <token>` (or cookie named `token`)

## Example Request

```sh
curl -X GET http://localhost:4000/users/profile \
  -H "Authorization: Bearer <your_jwt_token>"
```

## Example Successful Response

```json
{
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null,
    "__v": 0
  }
}
```

## Error Response Example

```json
{
  "message": "Authentication required"
}
```

# User Logout API

This endpoint logs out the authenticated user by blacklisting the token and clearing the cookie.

## Endpoint

`GET /users/logout`

## Headers

- `Authorization: Bearer <token>` (or cookie named `token`)

## Example Request

```sh
curl -X GET http://localhost:4000/users/logout \
  -H "Authorization: Bearer <your_jwt_token>"
```

## Example Successful Response

```json
{
  "message": "Logged out successfully"
}
```

## Error Response Example

```json
{
  "message": "Authentication required"
}
```

---

## Notes

- The password is hashed before storing in the database.
- The response includes a JWT token for authentication.
- The password field is not returned in the response.

For more details, see the implementation# Pilot Registration API






# Pilot Registration API

This section documents the pilot registration and authentication endpoints.

---

## Register Pilot

**Endpoint:**  
`POST /pilots/register`

**Request Body:**
```json
{
  "fullName": {
    "firstName": "John",
    "lastName": "Doe"
  },
  "email": "john.doe@example.com",
  "password": "yourpassword",
  "aerialVehicle": {
    "color": "Red",
    "plate": "DRN123",
    "capacity": 2,
    "aerialVehicleType": "drone"
  }
}
```

**Example Success Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null,
    "status": "inactive",
    "aerialVehicle": {
      "color": "Blue",
      "plate": "DRN456",
      "capacity": 3,
      "aerialVehicleType": "drone"
    },
    "location": {
      "lat": null,
      "lng": null
    },
    "__v": 0
  }
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Please enter a valid email address",
      "param": "email",
      "location": "body"
    }
  ]
}
```
or
```json
{
  "message": "All fields are required"
}
```

---

## Login Pilot

**Endpoint:**  
`POST /pilots/login`

**Request Body:**
```json
{
  "email": "jane.doe@example.com",
  "password": "pilotPass123"
}
```

**Example Success Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null,
    "status": "inactive",
    "aerialVehicle": {
      "color": "Blue",
      "plate": "DRN456",
      "capacity": 3,
      "aerialVehicleType": "drone"
    },
    "location": {
      "lat": null,
      "lng": null
    },
    "__v": 0
  }
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid Email",
      "param": "email",
      "location": "body"
    }
  ]
}
```
or
```json
{
  "message": "Invalid Email or Password"
}
```

---

## Get Pilot Profile

**Endpoint:**  
`GET /pilots/profile`

**Headers:**  
- `Authorization: Bearer <token>` (or cookie named `token`)

**Example Success Response:**
```json
{
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null,
    "status": "inactive",
    "aerialVehicle": {
      "color": "Blue",
      "plate": "DRN456",
      "capacity": 3,
      "aerialVehicleType": "drone"
    },
    "location": {
      "lat": null,
      "lng": null
    },
    "__v": 0
  }
}
```

**Example Error Response:**
```json
{
  "message": "Unathorized access"
}
```

---

## Logout Pilot

**Endpoint:**  
`GET /pilots/logout`

**Headers:**  
- `Authorization: Bearer <token>` (or cookie named `token`)

**Example Success Response:**
```json
{
  "message": "Pilot logged out successfully"
}
```

**Example Error Response:**
```json
{
  "message": "Unathorized access"
}
```

---

For more details, see the implementation in:

- [routes/pilot.routes.js](routes/pilot.routes.js)
- [controllers/pilot.controller.js](controllers/pilot.controller.js)



















# Maps API

This section documents the endpoints for location and distance services.

---

## Get Coordinates

**Endpoint:**  
`GET /maps/get-coordinates?address=<address>`

**Query Parameters:**
- `address` (string, required): The address to geocode.

**Headers:**  
- `Authorization: Bearer <token>` (or cookie named `token`)

**Example Request:**
```sh
curl -X GET "http://localhost:4000/maps/get-coordinates?address=New York" \
  -H "Authorization: Bearer <your_jwt_token>"
```

**Example Success Response:**
```json
{
  "ltd": 40.7127753,
  "lang": -74.0059728
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid value",
      "param": "address",
      "location": "query"
    }
  ]
}
```
or
```json
{
  "message": "Coordinate Not Found"
}
```

---

## Get Distance and Time

**Endpoint:**  
`GET /maps/get-distance?origin=<origin>&destination=<destination>`

**Query Parameters:**
- `origin` (string, required): The starting address.
- `destination` (string, required): The destination address.

**Headers:**  
- `Authorization: Bearer <token>` (or cookie named `token`)

**Example Request:**
```sh
curl -X GET "http://localhost:4000/maps/get-distance?origin=New York&destination=Boston" \
  -H "Authorization: Bearer <your_jwt_token>"
```

**Example Success Response:**
```json
{
  "distance": "306.12 km",
  "distanceInMeter": 306120,
  "duration": "3 hr 45 min",
  "durationInSeconds": 13500
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid value",
      "param": "origin",
      "location": "query"
    }
  ]
}
```
or
```json
{
  "message": "Distance Not Found"
}
```

---

## Get Location Suggestions

**Endpoint:**  
`GET /maps/get-suggestions?input=<input>`

**Query Parameters:**
- `input` (string, required): The partial address or location name.

**Headers:**  
- `Authorization: Bearer <token>` (or cookie named `token`)

**Example Request:**
```sh
curl -X GET "http://localhost:4000/maps/get-suggestions?input=New" \
  -H "Authorization: Bearer <your_jwt_token>"
```

**Example Success Response:**
```json
[
  "New York, United States of America",
  "New Delhi, India",
  "Newcastle upon Tyne, United Kingdom",
  "New Orleans, United States of America",
  "Newport, United Kingdom"
]
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid value",
      "param": "input",
      "location": "query"
    }
  ]
}
```
or
```json
{
  "message": "Something went wrong !"
}
```

---

For more details, see the implementation in:

- [routes/maps.route.js](routes/maps.route.js)
- [controllers/map.controller.js](controllers/map.controller.js)
- [services/maps.service.js](services/maps.service.js)









# Ride API

This section documents the endpoints for creating a ride and getting fare estimates.

---

## Create Ride

**Endpoint:**  
`POST /rides/create`

**Headers:**  
- `Authorization: Bearer <token>` (or cookie named `token`)

**Request Body:**
```json
{
  "pickup": "New York",
  "destination": "Boston",
  "aerialVehicleType": "drone",
  "fare": 520
}
```

**Validation Rules:**
- `pickup`: Required, string, minimum 3 characters.
- `destination`: Required, string, minimum 3 characters.
- `aerialVehicleType`: Required, string, must be either `"drone"`, `"airPod"`, or `"airCab"`.
- `fare`: Required, number.

**Example Request:**
```sh
curl -X POST http://localhost:4000/rides/create \
  -H "Authorization: Bearer <your_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "pickup": "New York",
    "destination": "Boston",
    "aerialVehicleType": "drone",
    "fare": 520
  }'
```

**Example Success Response:**
```json
{
  "_id": "666f1c2b8f1b2c001234abcd",
  "user": "665f1c2b8f1b2c0012345678",
  "pickup": "New York",
  "destination": "Boston",
  "otp": "1234",
  "fare": 520,
  "aerialVehicleType": "drone",
  "status": "pending",
  "__v": 0
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid pickup address",
      "param": "pickup",
      "location": "body"
    }
  ]
}
```
or
```json
{
  "message": "All fields are required"
}
```
or
```json
{
  "message": "pickup and destination are required"
}
```
or
```json
{
  "message": "Invalid token or unauthorized"
}
```

---

## Get Fare Estimate

**Endpoint:**  
`GET /rides/get-fair?pickup=<pickup>&destination=<destination>`

**Headers:**  
- `Authorization: Bearer <token>` (or cookie named `token`)

**Query Parameters:**
- `pickup`: Required, string, minimum 3 characters.
- `destination`: Required, string, minimum 3 characters.

**Example Request:**
```sh
curl -X GET "http://localhost:4000/rides/get-fair?pickup=New York&destination=Boston" \
  -H "Authorization: Bearer <your_jwt_token>"
```

**Example Success Response:**
```json
{
  "airTaxi": {
    "airPod": 1350,
    "airCab": 2100
  },
  "drone": 520
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid pickup address",
      "param": "pickup",
      "location": "query"
    }
  ]
}
```
or
```json
{
  "message": "pickup and destination are required"
}
```
or
```json
{
  "message": "Invalid token or unauthorized"
}
```
or
```json
{
  "message": "Internal server error"
}
```

---

## Confirm Ride

**Endpoint:**  
`POST /rides/confirm-ride`

**Headers:**  
- `Authorization: Bearer <pilot_token>` (or cookie named `token`)

**Request Body:**
```json
{
  "rideId": "666f1c2b8f1b2c001234abcd"
}
```

**Validation Rules:**
- `rideId`: Required, valid MongoDB ObjectId.

**Example Success Response:**
```json
{
  "_id": "666f1c2b8f1b2c001234abcd",
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null
  },
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null,
    "aerialVehicle": {
      "color": "Blue",
      "plate": "DRN456",
      "capacity": 3,
      "aerialVehicleType": "drone"
    },
    "location": {
      "lat": null,
      "lng": null
    }
  },
  "pickup": "New York",
  "destination": "Boston",
  "fare": 520,
  "aerialVehicleType": "drone",
  "status": "accepted"
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid ride ID",
      "param": "rideId",
      "location": "body"
    }
  ]
}
```
or
```json
{
  "message": "Ride not found"
}
```
or
```json
{
  "message": "Ride ID and Pilot ID are required"
}
```

---

## Start Ride

**Endpoint:**  
`GET /rides/start-ride?rideId=<rideId>&otp=<otp>`

**Headers:**  
- `Authorization: Bearer <pilot_token>` (or cookie named `token`)

**Query Parameters:**
- `rideId`: Required, valid MongoDB ObjectId.
- `otp`: Required, string, 4 digits.

**Example Success Response:**
```json
{
  "_id": "666f1c2b8f1b2c001234abcd",
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null
  },
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null
  },
  "pickup": "New York",
  "destination": "Boston",
  "fare": 520,
  "aerialVehicleType": "drone",
  "status": "ongoing"
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid ride ID",
      "param": "rideId",
      "location": "query"
    }
  ]
}
```
or
```json
{
  "message": "Ride not found"
}
```
or
```json
{
  "message": "Invalid OTP"
}
```
or
```json
{
  "message": "Ride ID and OTP are required"
}
```

---

## End Ride

**Endpoint:**  
`POST /rides/end-ride`

**Headers:**  
- `Authorization: Bearer <pilot_token>` (or cookie named `token`)

**Request Body:**
```json
{
  "rideId": "666f1c2b8f1b2c001234abcd"
}
```

**Validation Rules:**
- `rideId`: Required, valid MongoDB ObjectId.

**Example Success Response:**
```json
{
  "_id": "666f1c2b8f1b2c001234abcd",
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null
  },
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null
  },
  "pickup": "New York",
  "destination": "Boston",
  "fare": 520,
  "aerialVehicleType": "drone",
  "status": "completed"
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid ride ID",
      "param": "rideId",
      "location": "body"
    }
  ]
}
```
or
```json
{
  "message": "Ride not found"
}
```
or
```json
{
  "message": "You are not authorized to end this ride"
}
```
or
```json
{
  "message": "Ride ID is required"
}
```

---

...existing ride documentation...

## Cancel Ride (By Pilot)

**Endpoint:**  
`GET /rides/cancel-pilot-ride?rideId=<rideId>`

**Headers:**  
- `Authorization: Bearer <pilot_token>` (or cookie named `token`)

**Query Parameters:**
- `rideId`: Required, valid MongoDB ObjectId.

**Example Success Response:**
```json
{
  "_id": "666f1c2b8f1b2c001234abcd",
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null
  },
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null
  },
  "pickup": "New York",
  "destination": "Boston",
  "fare": 520,
  "aerialVehicleType": "drone",
  "status": "cancelled"
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid ride ID",
      "param": "rideId",
      "location": "query"
    }
  ]
}
```
or
```json
{
  "message": "You are not authorized to cancel this ride"
}
```

## Cancel Ride (By User)

**Endpoint:**  
`GET /rides/cancel-user-ride?rideId=<rideId>`

**Headers:**  
- `Authorization: Bearer <user_token>` (or cookie named `token`)

**Query Parameters:**
- `rideId`: Required, valid MongoDB ObjectId.

**Example Success Response:**
```json
{
  "_id": "666f1c2b8f1b2c001234abcd",
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null
  },
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null
  },
  "pickup": "New York",
  "destination": "Boston",
  "fare": 520,
  "aerialVehicleType": "drone",
  "status": "cancelled"
}
```

**Example Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid ride ID",
      "param": "rideId",
      "location": "query"
    }
  ]
}
```
or
```json
{
  "message": "You are not authorized to cancel this ride"
}
```

## Get Current Ride (Pilot)

**Endpoint:**  
`GET /rides/get-pilot-ride`

**Headers:**  
- `Authorization: Bearer <pilot_token>` (or cookie named `token`)

**Example Success Response:**
```json
{
  "_id": "666f1c2b8f1b2c001234abcd",
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null
  },
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null
  },
  "pickup": "New York",
  "destination": "Boston",
  "fare": 520,
  "aerialVehicleType": "drone",
  "status": "ongoing"
}
```

**Example Error Response:**
```json
{
  "message": "Invalid Pilot Details"
}
```

## Get Current Ride (User)

**Endpoint:**  
`GET /rides/get-user-ride`

**Headers:**  
- `Authorization: Bearer <user_token>` (or cookie named `token`)

**Example Success Response:**
```json
{
  "_id": "666f1c2b8f1b2c001234abcd",
  "user": {
    "_id": "665f1c2b8f1b2c0012345678",
    "fullName": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "email": "alice.smith@example.com",
    "socketId": null
  },
  "pilot": {
    "_id": "665f1c2b8f1b2c0012349999",
    "fullName": {
      "firstName": "Jane",
      "lastName": "Doe"
    },
    "email": "jane.doe@example.com",
    "socketId": null
  },
  "pickup": "New York",
  "destination": "Boston",
  "fare": 520,
  "aerialVehicleType": "drone",
  "status": "ongoing"
}
```

**Example Error Response:**
```json
{
  "message": "Invalid User Details"
}
```

## Get All Rides History (User)

**Endpoint:**  
`GET /rides/get-user-allride`

**Headers:**  
- `Authorization: Bearer <user_token>` (or cookie named `token`)

**Example Success Response:**
```json
[
  {
    "_id": "666f1c2b8f1b2c001234abcd",
    "user": {
      "_id": "665f1c2b8f1b2c0012345678",
      "fullName": {
        "firstName": "Alice",
        "lastName": "Smith"
      },
      "email": "alice.smith@example.com",
      "socketId": null
    },
    "pilot": {
      "_id": "665f1c2b8f1b2c0012349999",
      "fullName": {
        "firstName": "Jane",
        "lastName": "Doe"
      },
      "email": "jane.doe@example.com",
      "socketId": null
    },
    "pickup": "New York",
    "destination": "Boston",
    "fare": 520,
    "aerialVehicleType": "drone",
    "status": "completed",
    "otp": "1234"
  }
]
```

**Example Error Response:**
```json
{
  "message": "Invalid User Details"
}
```
or
```json
{
  "message": "Error fetching rides"
}
```

## Get All Rides History (Pilot)

**Endpoint:**  
`GET /rides/get-pilot-allride`

**Headers:**  
- `Authorization: Bearer <pilot_token>` (or cookie named `token`)

**Example Success Response:**
```json
[
  {
    "_id": "666f1c2b8f1b2c001234abcd",
    "user": {
      "_id": "665f1c2b8f1b2c0012345678",
      "fullName": {
        "firstName": "Alice",
        "lastName": "Smith"
      },
      "email": "alice.smith@example.com",
      "socketId": null
    },
    "pilot": {
      "_id": "665f1c2b8f1b2c0012349999",
      "fullName": {
        "firstName": "Jane",
        "lastName": "Doe"
      },
      "email": "jane.doe@example.com",
      "socketId": null
    },
    "pickup": "New York",
    "destination": "Boston",
    "fare": 520,
    "aerialVehicleType": "drone",
    "status": "completed",
    "otp": "1234"
  }
]
```

**Example Error Response:**
```json
{
  "message": "Invalid Pilot Details"
}
```
or
```json
{
  "message": "Error fetching rides"
}
```

---

For more details, see the implementation in:

- [routes/ride.routes.js](routes/ride.routes.js)
- [controllers/ride.controller.js](controllers/ride.controller.js)
-
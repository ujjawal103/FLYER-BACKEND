const userModel = require("../models/user.model")



module.exports.createUser = async ({email , firstName , lastName , password}) => {
  if(!firstName || !email || !password){
    throw new Error("All fields are required");
  }
  else{
    const user = userModel.create({
        fullName : {
            firstName,
            lastName,
        },
        email ,
        password
    })
    return user;
  }
}
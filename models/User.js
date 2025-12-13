const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name : {
            type : String, 
            required : true
        }, 
        contact : {
            type : String, 
            unique : true, 
            required : true
        }, 
        password : {
            type : String, 
        }, 
        status : {
            type : String, 
            default : "Hola Amigos !!"
        }, 
        online : {
            type : Boolean, 
            default : false, 
        },
        lastSeen : {
            type : Date, 
            default : Date.now
        }
    }, 
    {timestamps : true }
); 

module.exports = mongoose.model("ProfileUser", userSchema, "profile_users");


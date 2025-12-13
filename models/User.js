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
        avatar : {
            type : String,
            default : ""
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
        },
        // User Settings
        settings : {
            notifications : {
                messageNotifications : { type : Boolean, default : true },
                soundEnabled : { type : Boolean, default : true },
                vibrationEnabled : { type : Boolean, default : true }
            },
            privacy : {
                lastSeenVisibility : { type : String, enum : ["everyone", "contacts", "nobody"], default : "everyone" },
                profilePhotoVisibility : { type : String, enum : ["everyone", "contacts", "nobody"], default : "everyone" },
                statusVisibility : { type : String, enum : ["everyone", "contacts", "nobody"], default : "everyone" },
                readReceipts : { type : Boolean, default : true }
            },
            theme : {
                mode : { type : String, enum : ["light", "dark", "auto"], default : "light" }
            }
        },
        // User Relationships
        contacts : [{
            userId : { type : mongoose.Schema.Types.ObjectId, ref : "ProfileUser" },
            addedAt : { type : Date, default : Date.now }
        }],
        blockedUsers : [{
            userId : { type : mongoose.Schema.Types.ObjectId, ref : "ProfileUser" },
            blockedAt : { type : Date, default : Date.now },
            reason : { type : String, default : "" }
        }],
        // Account Level Metadata
        accountMetadata : {
            accountCreatedAt : { type : Date, default : Date.now },
            emailVerified : { type : Boolean, default : false },
            phoneVerified : { type : Boolean, default : false },
            twoFactorEnabled : { type : Boolean, default : false },
            accountStatus : { type : String, enum : ["active", "suspended", "deleted"], default : "active" },
            lastPasswordChange : { type : Date, default : Date.now },
            loginAttempts : { type : Number, default : 0 },
            lastLoginAt : { type : Date },
            deviceInfo : [{
                deviceId : String,
                deviceName : String,
                lastActive : Date
            }]
        }
    }, 
    {timestamps : true }
); 

module.exports = mongoose.model("ProfileUser", userSchema, "profile_users");


const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
    const token = req.header("Authorization")?.replace("Bearer ", ""); 

    if(!token){
        return res.status(401).json({
            message : "Access denied. No token detected"
        }); 
    }

    // If token is present, verify the token
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET); 
        req.user = decoded ;
        next(); 
    }catch(err){
        res.status(403).json({
            message : "Invalid token"
        }); 
    }
}; 
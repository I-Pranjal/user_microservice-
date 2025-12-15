const jwt = require("jsonwebtoken");

module.exports =  (req, res, next) => {
  const authHeader = req.headers.authorization  ;
  console.log("Authorization Header:", authHeader);
  
  // Check if token is present 
  if(!authHeader || !authHeader.startsWith("Bearer ")){
    console.log("No token provided or invalid format");
    return res.status(401).json({
      message : "No token provided" 
    }); 
 }

  const token = authHeader.split(" ")[1]; 

  try{
      // Verifying the token 
      const decoded = jwt.verify(token, process.env.JWT_SECRET); 
      console.log("Decoded JWT:", decoded);

      // Attach user info to the request 
      req.user = { id: decoded.userId } ; 

      next() ; 
  }catch(error){
    console.log("Token verification failed:", error.message);
    return res.status(401).json({
      message : error.message
    }); 
  }
  
}
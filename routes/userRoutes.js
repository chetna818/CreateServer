    const express = require("express");
   const router = express.Router();
 
   const authController = require("../controllers/authController");
    const userController = require("../controllers/userController");
    
//except post add loginuser in place of verifytoken
//inherit parent token query

    
    router.get("/getuser",authController.loginUser, userController.getUsers);


    router.post("/createuser", userController.createUser);
     router.patch("/updateuserprofile",authController.loginUser,userController.userProfileUpdate);
    router.put("/updatingUser", authController.loginUser,userController.updateUser);
    router.delete("/deleteUser", authController.loginUser,userController.deleteUser);
    router.patch("/updateUser",authController.loginUser, userController.updateUserPartial);
    router.get("/countuser", userController.countUsers);
    router.get("/getids", userController.idUsers);
    module.exports = router;

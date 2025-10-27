const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

router.post("/createToken", authController.createToken);
//router.post("/verifyToken", authController.verifyToken);
// In authRoutes.js
router.get('/verifyToken', authController.verifyToken, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Token is valid",
        user: req.user
    });
});
router.post("/signup", authController.signup);
router.post("/login", authController.loginUser); 
router.post("/generateotp", authController.generateOTP); 
router.post("/verifyotp", authController.verifyOTP); 
router.post("/signupemail", authController.emailSignup);
router.post("/loginemail", authController.loginWithEmail); 


module.exports = router;

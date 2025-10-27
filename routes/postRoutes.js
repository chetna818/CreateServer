const express = require("express");
const router = express.Router(); 


const postController = require("../controllers/postController");
const authController = require("../controllers/authController");


router.post("/create", authController.loginUser,postController.createPost);
router.patch("/updatePostPartial/:id", authController.loginUser,postController.updatePostPartial);
router.delete("/deletePost/:id", authController.loginUser,postController.deletePost);
module.exports = router;
const Post = require("../models/postModel");
const User = require("../models/userModel");


exports.createPost = async (req, res) => {
  try {
    const userId = req.user.id;
    const { postTitle, postDescription, postURL, postReviews } = req.body;
   
    const newPost = await Post.create({
      postTitle,
      postDescription,
      postURL,
      postReviews

      
      
    });
        console.log("User ID:", userId); 
    res.status(201).json({
      status: "success",
      message: "Post created successfully",
      data: newPost,
       userId
    });
  
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message,
    });
  }
};


exports.deletePost = async (req, res) => {
  try {
    const postId=req.params.id
    const userId = req.user.id;

    const deletedPost = await Post.findByIdAndDelete(postId);

    if (!deletedPost) {
      return res.status(404).json({
        status: "fail",
        message: "Post not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Post deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

exports.updatePostPartial = async (req, res) => {
  try {
    const postId = req.params.id;   
    const userId = req.user.id;     

    const post = await Post.findById(postId);

    if (post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }

    

    const { postTitle, postDescription, postURL } = req.body;

    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { postTitle, postDescription, postURL },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      status: "success",
      message: "Post updated successfully",
      data: updatedPost,
    });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};


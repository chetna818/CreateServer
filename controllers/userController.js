const authController = require("../controllers/authController");
const User = require("../models/userModel");

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find(); // fetch all users
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, phone, address, password, gender, interest } = req.body;
    const newUser = new User({ name, email, phone, address, password, gender });
    //console.log(name,email,phone,password,address,gender);
    const savedUser = await newUser.save(); 
    console.log(savedUser);
    //let createToken = await authController.createToken();
    //console.log(token);
    res.status(201).json(savedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
  
};

exports.updateUser = async (req, res) => {
  try {
    const userId = req.user.id; 
    const { name, email, gender, phone, password, address } = req.body;

    const updateUser = await User.findByIdAndUpdate(
      userId,
      { name, email, gender, phone, password, address },
      { new: true, runValidators: true }
    );

    if (!updateUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User updated successfully", data: updateUser });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
  

    
exports.updateUserPartial = async (req, res) => {
  try {
    const userId = req.user.id; 
    console.log(userId)
    const { name, email, gender, phone, password, address } = req.body;

    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    
    if (gender !== undefined) user.gender = gender;
    if (phone !== undefined) user.phone = phone;
    if (password !== undefined) user.password = password;
    if (address !== undefined) user.address = address;

    
    

    await user.save();

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.userProfileUpdate = async (req, res) => {
  try {
    const userId = req.user.id;
    const { interest, userPostData } = req.body; 
    


    const updatedUser = await User.findByIdAndUpdate(
      userId,
     
      { $push:
         {
          interest: interest,
          userPostData: { $each: userPostData } 
        }},
      
      { new: true, runValidators: true }
    );
     console.log(updatedUser)

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    res.status(200).json({
      status: "success",
      data: updatedUser
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};





exports.deleteUser = async (req, res) => {
  try {
    const userId = req.user.id;  
    

    if (!userId) {
      return res.status(400).json({ message: "User ID is required to delete user" });
    }

    const deleteUser = await User.findByIdAndDelete(userId);  

    if (!deleteUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully", deleteUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



exports.countUsers = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments(); 
    res.status(200).json({
      status: 'success',
      totalUsers
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err.message
    });
  }
};

exports.idUsers= async (req, res) => {
  try {
    
    const users = await User.find({}, '_id');  // only _id field
    const ids = users.map(user => user._id);
    
    res.json({
      count: ids.length,
      ids: ids
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


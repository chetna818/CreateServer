const User = require('../models/userModel'); 

const jwt= require("jsonwebtoken");

const userController = require("./userController"); 

const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

exports.createToken = async (req, res) => {
  try {
    const { id, name } = req.body; 

   
    const token = jwt.sign(
      { id, name }, process.env.JWT_SECRET, { expiresIn: "1h" });
    
      
    

    res.status(200).json({ token });
    console.log(token);
  } catch (error) {
    res.status(500).json({ message: "Error creating token", error: error.message });
  }
};

exports.verifyToken = catchAsync(async (req, res, next) => {
    let token;

    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Authentication required. Please log in.' 
        });
    }

    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    
    const user = await User.findById(decoded.id);
    if (!user) {
        return res.status(401).json({ 
            success: false, 
            message: 'The user belonging to this token no longer exists.' 
        });
    }

    
    req.user = user; 
    next();
});



exports.signup = async (req, res) => {
  try {
    
    const newUser = await User.create(req.body);

    
    const token = jwt.sign(
      { id: newUser._id, phone: newUser.phone },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
      );
       newUser.token = token; 
      await newUser.save();

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: newUser
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};









exports.loginUser = async (req, res, next) =>  {
  try {
   
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token not provided",
      });
    }

    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }
   
    
    /*res.status(200).json({
      success: true,
      message: "Login successful through token",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        address: user.address,
      },
    });*/

     req.user = user;

    
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
      error: error.message,
    });
  }
};



exports.generateOTP = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ success: false, message: "Token not provided" });
    }

    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { phone } = decoded;
  console.log(decoded);
    
    if (!/^\+91[0-9]{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: "Invalid phone number format" });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

   
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    
    user.otp = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    user.otpVerified = false; 
    await user.save();

    res.status(200).json({
      success: true,
      message: "OTP generated successfully (valid for 5 minutes)",
      otp, 
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    
    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: "Phone and OTP required" });
    }

    
    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    

     if (user.otpVerified) {
      return res.status(400).json({ 
          success: false, 
          message: "OTP already used" 
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

   
    if (user.otpExpires < Date.now()) {
      user.otp = undefined; // remove OTP
      await user.save();
      return res.status(400).json({ success: false, message: "OTP expired" });
    }


    
    user.otpVerified = true;
    user.otp = undefined; 
    await user.save();

    res.status(200).json({ success: true, message: "OTP verified successfully" });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



exports.emailSignup = async (req, res) => {
  try {
    const { name, email, phone, password, gender, address } = req.body;

    const newUser = await User.create({
      name,
      email,
      phone,
      password, 
      gender,
      address,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: newUser,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};



exports.loginWithEmail = async (req, res) => {
  try {
    const { email, password } = req.body;

    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

   
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found. Please signup first." });
    }

   
    const correct = await user.correctPassword(password, user.password);
    if (!correct) {
      return res.status(401).json({ success: false, message: "Incorrect password" });
    }

   
    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        address: user.address,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


/*exports.requestOTP = async (req, res) => {
  try {
    const { phone, accountType = 'user' } = req.body; // Default to 'user'
    if (!phone) return res.status(400).json({ message: "Phone number is required" });

    let account;
    let detectedAccountType;

    // Check both collections
    const [foundUser, foundPartner] = await Promise.all([
      User.findOne({ phone }),
      Partner.findOne({ phone })
    ]);

    // If requesting partner and partner exists, use partner
    if (accountType === 'partner' && foundPartner) {
      account = foundPartner;
      detectedAccountType = 'partner';
    }
    // If requesting user and user exists, use user
    else if (accountType === 'user' && foundUser) {
      account = foundUser;
      detectedAccountType = 'user';
    }
    // If account exists but not the requested type, return error
    else if ((accountType === 'partner' && foundUser) || (accountType === 'user' && foundPartner)) {
      return res.status(400).json({
        message: `Phone number already registered as ${foundUser ? 'user' : 'partner'}`,
        existingAccountType: foundUser ? 'user' : 'partner',
        suggestion: 'Use a different phone number or contact support'
      });
    }
    // No account exists, create new based on requested type
    else {
      if (accountType === 'partner') {
        account = await Partner.create({ phone });
        detectedAccountType = 'partner';
      } else {
        account = await User.create({ phone });
        detectedAccountType = 'user';
      }
    }

    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + (process.env.OTP_EXPIRY || 10) * 60000);

    // Update OTP details
    account.otp = otp;
    account.otpExpires = otpExpires;
    await account.save();

    // Send OTP based on environment
    const otpResponse = await sendOTP(phone, otp);

    if (!otpResponse.success) {
      return res.status(500).json({
        message: "OTP sending failed",
        error: otpResponse.error
      });
    }

    res.status(200).json({
      message: "OTP sent successfully",
      mode: isProduction() ? 'production' : 'development',
      accountType: detectedAccountType,
      // Include OTP in development for testing
      ...(!isProduction() && {
        otp: otp,
        expiresIn: `${process.env.OTP_EXPIRY || 10} minutes`,
        accountId: account._id
      })
    });
  } catch (error) {
    console.error("OTP request error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};*/
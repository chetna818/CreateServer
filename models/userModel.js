const mongoose = require("mongoose");
const bcrypt = require("bcrypt");


const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  interest: {
    type: [String],
    default: []
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    validate: [
    {
      validator: function(v) {
        return v.startsWith("+91");
      },
      message: props => `${props.value} must start with +91`
    },
    {
      validator: function(v) {
        return /^\+91[0-9]{10}$/.test(v);
      },
      message: props => `${props.value} must have exactly 10 digits after +91`
    }
  ]

  },
   otp: {
    type: String
    
  },
  otpExpires: Date,
  otpVerified: {
    type: Boolean,
    default: false
  },
  address: String,
  password: {
    type: String,
   
    minlength: 6
  },
  gender: {
    type: String,
    
  },
  userPostData:[{
  postTitle: {
    type: String,
    required: true,
    trim: true,
  },
  postDescription: {
    type: String,
    required: true,
  },
  
  postURL: {
    type: String,
    required: true,
  },
  }],
 
  
}, { timestamps: true });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10); // 10 salt rounds
  next();
});

// Method to check password
userSchema.methods.correctPassword = async function (candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};


const User = mongoose.model("User", userSchema);

module.exports = User;

const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
const { User } = require("../models");

/**
* Utility: Generate JWT token for a user
* ----------------------------------------------------
* - Encodes user ID, email, and role into the token
* - Uses a secret key (JWT_SECRET) from environment variables
* - Default expiration = 7 days (can be overridden with JWT_EXPIRES_IN)
*
* @param {Object} user - User instance
* @returns {string} JWT token
*/
const generateToken = (user) => {
 return jwt.sign(
   {
     userId: user.id,
     email: user.email,
     role: user.role,
   },
   process.env.JWT_SECRET,
   {
     expiresIn: process.env.JWT_EXPIRES_IN || "7d",
   },
 );
};

/**
* Controller: Register a new user
* ----------------------------------------------------
* - Validates input (username, email, password required)
* - Hashing is handled by Sequelize model hook
* - Creates user and generates JWT for immediate login
*
* @route POST /api/auth/register
* @access Public
*/
const register = async (req, res) => {
 try {
   const { username, email, password, role, profession, yearsOfExperience } = req.body;

   // Validate required fields
   if (!username || !email || !password) {
     return res.status(400).json({
       success: false,
       message: "Username, email, and password are required",
     });
   }

   // If registering as doctor, validate profession and yearsOfExperience
   if (role === "doctor") {
     if (!profession) {
       return res.status(400).json({
         success: false,
         message: "Profession is required for doctor registration",
       });
     }
     if (yearsOfExperience === undefined || yearsOfExperience === null) {
       return res.status(400).json({
         success: false,
         message: "Years of experience is required for doctor registration",
       });
     }
     if (yearsOfExperience < 0) {
       return res.status(400).json({
         success: false,
         message: "Years of experience must be a positive number",
       });
     }
   }

   // Create new user in database
   // Role defaults to "patient" if not provided
   const userData = {
     username,
     email,
     password,
     role: role || "patient",
   };

   // Add doctor-specific fields if role is doctor
   if (role === "doctor") {
     userData.profession = profession;
     userData.yearsOfExperience = parseInt(yearsOfExperience);
   }

   const user = await User.create(userData);

   // Generate token for new user
   const token = generateToken(user);

   res.status(201).json({
     success: true,
     message: "User registered successfully",
     data: {
       user: user.toJSON(), // Removes password automatically
       token,
     },
   });
 } catch (error) {
   console.error("Registration error:", error);

   // Handle validation errors (e.g. invalid email format)
   if (error.name === "SequelizeValidationError") {
     const messages = error.errors.map((err) => err.message);
     return res.status(400).json({
       success: false,
       message: "Validation failed",
       errors: messages,
     });
   }

   // Handle duplicate username/email
   if (error.name === "SequelizeUniqueConstraintError") {
     const field = error.errors[0].path;
     return res.status(400).json({
       success: false,
       message: `${field} already exists`,
     });
   }

   // Generic server error
   res.status(500).json({
     success: false,
     message: "Internal server error",
   });
 }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Generate a reset token (valid for 15 min)
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    // Create password reset link
    const resetLink = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;

    // Send email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Link",
      html: `
        <p>Hello ${user.username},</p>
        <p>Click the link below to reset your password:</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>This link expires in 15 minutes.</p>
      `,
    });

    res.json({ success: true, message: "Password reset email sent" });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};  

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Validate required fields
    if (!token || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: "Token and new password are required" 
      });
    }

    // Validate password length
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: "Password must be at least 6 characters long" 
      });
    }

    // Verify and decode the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user by ID from token
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Update password - the model's beforeUpdate hook will hash it automatically
    // We set the plain text password and let Sequelize hooks handle the hashing
    await user.update({ password: newPassword });

    res.json({ 
      success: true, 
      message: "Password reset successfully. You can now login with your new password." 
    });
  } catch (error) {
    console.error("Reset password error:", error);
    
    // Handle JWT errors specifically
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid or expired reset token. Please request a new password reset." 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: "Failed to reset password. Please try again." 
    });
  }
};


/**
* Controller: Login user
* ----------------------------------------------------
* - Validates input (email + password required)
* - Finds user by email
* - Validates password with bcrypt
* - Returns JWT token on success
*
* @route POST /api/auth/login
* @access Public
*/
const login = async (req, res) => {
 try {
   const { email, password } = req.body;

   // Check if required fields are provided
   if (!email || !password) {
     return res.status(400).json({
       success: false,
       message: "Email and password are required",
     });
   }

   // Find user by email (include password for validation)
   const user = await User.findOne({
     where: { email },
     attributes: [
       "id",
       "username",
       "email",
       "password",
       "role",
       "createdAt",
       "updatedAt",
     ],
   });

   if (!user) {
     return res.status(401).json({
       success: false,
       message: "Invalid email or password",
     });
   }

   // Validate password using instance method
   const isValidPassword = await user.validatePassword(password);
   if (!isValidPassword) {
     return res.status(401).json({
       success: false,
       message: "Invalid email or password",
     });
   }

   // Generate JWT token
   const token = generateToken(user);

   res.json({
     success: true,
     message: "Login successful",
     data: {
       user: user.toJSON(), // Removes password automatically
       token,
     },
   });
 } catch (error) {
   console.error("Login error:", error);
   res.status(500).json({
     success: false,
     message: "Internal server error",
   });
 }
};

/**
* Controller: Get Current User Profile
* ----------------------------------------------------
* - Uses `authenticateToken` middleware to set req.user
* - Returns the logged-in user's data (no password)
*
* @route GET /api/auth/profile
* @access Private
*/
const getProfile = async (req, res) => {
 try {
   res.json({
     success: true,
     data: {
       user: req.user.toJSON(),
     },
   });
 } catch (error) {
   console.error("Get profile error:", error);
   res.status(500).json({
     success: false,
     message: "Internal server error",
   });
 }
};

module.exports = {
 register,
 login,
 forgotPassword,
 resetPassword,
 getProfile,
};
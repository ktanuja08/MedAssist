const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Create Token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Register User
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    console.log(`Hashing password for ${email}...`);
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    const token = signToken(user._id);

    res.status(201).json({
      status: 'success',
      token,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          notificationsEnabled: user.notificationsEnabled,
        },
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Login User
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    console.log('--- LOGIN DEBUG ---');
    console.log('Email:', email);
    const user = await User.findOne({ email });
    if (!user) {
      console.log('DEBUG: User not found in database');
      return res.status(401).json({ message: 'Incorrect email or password' });
    }

    console.log('DEBUG: User found, checking password...');
    console.log('DEBUG: Candidate password length:', password.length);
    console.log('DEBUG: Stored hash length:', user.password.length);
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('DEBUG: Password did NOT match');
      return res.status(401).json({ message: 'Incorrect email or password' });
    }

    console.log('Login successful for:', email);
    const token = signToken(user._id);

    res.status(200).json({
      status: 'success',
      token,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          notificationsEnabled: user.notificationsEnabled,
        },
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.status(200).json({
      status: 'success',
      data: { user },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update Profile (for notifications toggle)
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { notificationsEnabled: req.body.notificationsEnabled },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      status: 'success',
      data: { user },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/usermodel';
import type { AsyncController } from '../services/express';

export const register: AsyncController = async (req, res) => {
  try {
    const { username, password, role , email} = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const findUser = await User.findOne({ username });
    if (findUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashedPassword, role: 'user' , email });
    await user.save();

    return res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Error registering user:', error);
    return res.status(500).json({ message: 'Error registering user' });
  }
};

export const login: AsyncController = async (req, res) => {
  try {
    const { username, password } = req.body;
    const secretKey = process.env.secretKey;
     const refreshSecret = process.env.REFRESH_SECRET;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    if (!secretKey) {
      return res.status(500).json({ message: 'JWT secret key is not configured' });
    }

    const findUser = await User.findOne({ username });
    if (!findUser) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    const isMatch = await bcrypt.compare(password, findUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { id: findUser._id, username: findUser.username , role: findUser.role}, 
      secretKey,
      { expiresIn: '1d' }
    );


     const refreshToken = jwt.sign(
      { id: findUser._id },
      refreshSecret!,
      { expiresIn: '7d' }
    );



    findUser.refreshToken = refreshToken;
    await findUser.save();

    return res.status(200).json({ message: 'Login successful', token, refreshToken });
  } catch (error) {
    console.error('Error logging in:', error);
    return res.status(500).json({ message: 'Error logging in' });
  }
};





export const refreshTokenHandler: AsyncController = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const refreshSecret = process.env.REFRESH_SECRET;
    const accessSecret = process.env.secretKey;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token required" });
    }

    // 1. verify token
    const decoded = jwt.verify(refreshToken, refreshSecret!) as any;

    const user = await User.findById(decoded.id);

   
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }



    const newAccessToken = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      accessSecret!,
      { expiresIn: '1d' }
    );

    return res.json({ token: newAccessToken });

  } catch (err) {
    return res.status(403).json({ message: "Token expired or invalid" });
  }
};



export const getAllUsers: AsyncController = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error getting users' });
    }
};


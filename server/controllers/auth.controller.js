import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import { asyncHandler } from '../middleware/error.middleware.js';

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) {
    return res.status(400).json({ message: 'Email already registered' });
  }
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: generateToken(user._id), user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  res.json({ token: generateToken(user._id), user });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json(req.user);
});

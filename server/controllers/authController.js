const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');
const { validateRegister, validateLogin, validateProfile } = require('../utils/validators');

const SALT_ROUNDS = 12;
// A real bcrypt hash of a random string, used so unknown emails take as long to reject as wrong passwords.
const DUMMY_HASH = bcrypt.hashSync('studynova-dummy-password', 10);

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { errors, value } = validateRegister(req.body);
  if (errors.length) throw new ApiError(400, 'Please fix the highlighted fields.', errors);

  const existing = await User.findOne({ email: value.email });
  if (existing) throw new ApiError(409, 'An account with this email already exists.', [{ field: 'email', message: 'This email is already registered.' }]);

  const hash = await bcrypt.hash(value.password, SALT_ROUNDS);
  const user = await User.create({ name: value.name, email: value.email, password: hash });

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { token: signToken(user._id), user },
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { errors, value } = validateLogin(req.body);
  if (errors.length) throw new ApiError(400, 'Please fix the highlighted fields.', errors);

  const user = await User.findOne({ email: value.email }).select('+password');
  const matches = await bcrypt.compare(value.password, user ? user.password : DUMMY_HASH);
  if (!user || !matches) throw new ApiError(401, 'Invalid email or password.');

  res.json({
    success: true,
    message: 'Logged in successfully.',
    data: { token: signToken(user._id), user },
  });
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

// PATCH /api/auth/me
const updateProfile = asyncHandler(async (req, res) => {
  const { errors, value } = validateProfile(req.body);
  if (errors.length) throw new ApiError(400, 'Please fix the highlighted fields.', errors);

  req.user.name = value.name;
  req.user.avatarUrl = value.avatarUrl;
  await req.user.save();

  res.json({ success: true, message: 'Profile updated successfully.', data: { user: req.user } });
});

module.exports = { register, login, me, updateProfile };

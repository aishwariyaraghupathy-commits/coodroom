import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const authRequestCounts = new Map()
const AUTH_WINDOW_MS = 15 * 60 * 1000
const AUTH_REQUEST_LIMIT = 20

function authRateAllowed(key) {
  const now = Date.now()
  const entries = (authRequestCounts.get(key) || []).filter((timestamp) => timestamp > now - AUTH_WINDOW_MS)
  if (entries.length >= AUTH_REQUEST_LIMIT) {
    authRequestCounts.set(key, entries)
    return false
  }
  entries.push(now)
  authRequestCounts.set(key, entries)
  return true
}

function validEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    const error = new Error('JWT_SECRET is not configured')
    error.status = 500
    throw error
  }

  return jwt.sign({ sub: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

function publicUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
  }
}

export async function register(req, res, next) {
  try {
    const { fullName, email, password } = req.body
    if (!authRateAllowed(`register:${req.ip}`)) {
      return res.status(429).json({ message: 'Too many registration attempts. Please try again later.' })
    }
    if (typeof fullName !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Full name, email, and password are required.' })
    }
    if (fullName.trim().length < 2 || fullName.trim().length > 80) {
      return res.status(400).json({ message: 'Full name must be between 2 and 80 characters.' })
    }
    if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existingUser = await User.findOne({ email: normalizedEmail })
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    const user = await User.create({ fullName: fullName.trim(), email: normalizedEmail, password })
    const token = createToken(user._id)

    return res.status(201).json({ message: 'Registration successful.', token, user: publicUser(user) })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }
    return next(error)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    if (!authRateAllowed(`login:${req.ip}:${typeof email === 'string' ? email.trim().toLowerCase() : 'invalid'}`)) {
      return res.status(429).json({ message: 'Too many login attempts. Please try again later.' })
    }
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }
    if (!validEmail(email) || password.length > 128) {
      return res.status(400).json({ message: 'Enter a valid email address and password.' })
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const token = createToken(user._id)
    return res.json({ message: 'Login successful.', token, user: publicUser(user) })
  } catch (error) {
    return next(error)
  }
}

export async function getCurrentUser(req, res) {
  return res.json({ user: publicUser(req.user) })
}

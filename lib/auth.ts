import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { query, queryOne, execute } from './db'
import { v4 as uuidv4 } from 'uuid'
import type { User, AuthUser, UserRole } from './types'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'
)
const TOKEN_EXPIRY = '7d'
const COOKIE_NAME = 'auth_token'

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

// JWT Token Management
export async function createToken(user: AuthUser): Promise<string> {
  return new SignJWT({ 
    id: user.id, 
    email: user.email, 
    role: user.role,
    profileId: user.profileId 
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(JWT_SECRET)
}

export async function verifyToken(token: string): Promise<AuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return payload as unknown as AuthUser
  } catch {
    return null
  }
}

// Cookie Management
export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  })
}

export async function removeAuthCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(COOKIE_NAME)
}

export async function getAuthCookie(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get(COOKIE_NAME)?.value || null
}

// Get current user from cookie
export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = await getAuthCookie()
  if (!token) return null
  return verifyToken(token)
}

// User Registration
interface RegisterData {
  email: string
  password: string
  role: UserRole
}

// Generate 6-digit verification code
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// Send verification code via email
async function sendVerificationCodeEmail(email: string, code: string): Promise<void> {
  // For development, log to console
  if (process.env.NODE_ENV === 'development') {
    console.log(`\n📧 EMAIL VERIFICATION CODE FOR: ${email}`)
    console.log(`🔐 CODE: ${code}`)
    console.log(`⏰ Valid for 15 minutes\n`)
  }
  
  // In production, integrate with email service (SendGrid, AWS SES, Nodemailer, etc.)
  // Example with nodemailer:
  // const transporter = nodemailer.createTransport({...})
  // await transporter.sendMail({
  //   from: process.env.EMAIL_FROM,
  //   to: email,
  //   subject: 'Email Verification - Attachment Hub',
  //   html: `Your verification code is: <strong>${code}</strong>. Valid for 15 minutes.`
  // })
}

export async function registerUser(data: RegisterData): Promise<{ user: User; email: string; requiresVerification: boolean }> {
  const { email, password, role } = data
  
  // Check if user already exists
  const existingUser = await queryOne<{ id: string }>(
    'SELECT id FROM users WHERE email = ?',
    [email]
  )
  
  if (existingUser) {
    throw new Error('User with this email already exists')
  }
  
  const id = uuidv4()
  const passwordHash = await hashPassword(password)
  const verificationCode = generateVerificationCode()
  const verificationExpires = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
  
  await execute(
    `INSERT INTO users (id, email, password_hash, role, verification_token, verification_expires, email_verified)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, email, passwordHash, role, verificationCode, verificationExpires, false]
  )
  
  // Send verification code email
  await sendVerificationCodeEmail(email, verificationCode)
  
  const user: User = {
    id,
    email,
    role,
    emailVerified: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  
  return { user, email, requiresVerification: true }
}

// Email Verification
export async function verifyEmail(token: string): Promise<boolean> {
  const user = await queryOne<{ id: string; verification_expires: Date }>(
    'SELECT id, verification_expires FROM users WHERE verification_token = ?',
    [token]
  )
  
  if (!user) return false
  
  if (new Date(user.verification_expires) < new Date()) {
    return false
  }
  
  await execute(
    `UPDATE users SET email_verified = TRUE, verification_token = NULL, verification_expires = NULL WHERE id = ?`,
    [user.id]
  )
  
  return true
}

// Verify code (6-digit code sent to email)
export async function verifyCode(email: string, code: string): Promise<{ success: boolean; user?: AuthUser }> {
  const user = await queryOne<{ id: string; verification_token: string | null; verification_expires: Date | null; role: UserRole }>(
    'SELECT id, verification_token, verification_expires, role FROM users WHERE email = ?',
    [email]
  )
  
  if (!user) {
    throw new Error('User not found')
  }
  
  if (!user.verification_token) {
    throw new Error('No verification code has been sent for this email')
  }
  
  if (user.verification_expires && new Date(user.verification_expires) < new Date()) {
    throw new Error('Verification code has expired. Please register again.')
  }
  
  if (user.verification_token !== code) {
    throw new Error('Invalid verification code. Please try again.')
  }
  
  // Mark email as verified
  await execute(
    `UPDATE users SET email_verified = TRUE, verification_token = NULL, verification_expires = NULL WHERE id = ?`,
    [user.id]
  )
  
  // Get profile ID if exists
  let profileId: string | undefined
  if (user.role === 'student') {
    const profile = await queryOne<{ id: string }>(
      'SELECT id FROM student_profiles WHERE user_id = ?',
      [user.id]
    )
    profileId = profile?.id
  } else if (user.role === 'employer') {
    const profile = await queryOne<{ id: string }>(
      'SELECT id FROM employer_profiles WHERE user_id = ?',
      [user.id]
    )
    profileId = profile?.id
  }
  
  const authUser: AuthUser = {
    id: user.id,
    email,
    role: user.role,
    profileId,
  }
  
  return { success: true, user: authUser }
}

// User Login
interface LoginData {
  email: string
  password: string
}

interface UserRow {
  id: string
  email: string
  password_hash: string
  role: UserRole
}

export async function loginUser(data: LoginData): Promise<{ user: AuthUser; token: string }> {
  const { email, password } = data
  
  const user = await queryOne<UserRow>(
    'SELECT id, email, password_hash, role FROM users WHERE email = ?',
    [email]
  )
  
  if (!user) {
    throw new Error('Invalid email or password')
  }
  
  const passwordValid = await verifyPassword(password, user.password_hash)
  if (!passwordValid) {
    throw new Error('Invalid email or password')
  }
  
  // Get profile ID if exists
  let profileId: string | undefined
  if (user.role === 'student') {
    const profile = await queryOne<{ id: string }>(
      'SELECT id FROM student_profiles WHERE user_id = ?',
      [user.id]
    )
    profileId = profile?.id
  } else if (user.role === 'employer') {
    const profile = await queryOne<{ id: string }>(
      'SELECT id FROM employer_profiles WHERE user_id = ?',
      [user.id]
    )
    profileId = profile?.id
  }
  
  const authUser: AuthUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    profileId,
  }
  
  const token = await createToken(authUser)
  
  return { user: authUser, token }
}

// Password Reset
export async function createPasswordResetToken(email: string): Promise<string | null> {
  const user = await queryOne<{ id: string }>(
    'SELECT id FROM users WHERE email = ?',
    [email]
  )
  
  if (!user) return null
  
  const resetToken = uuidv4()
  const resetExpires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour
  
  await execute(
    'UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?',
    [resetToken, resetExpires, user.id]
  )
  
  return resetToken
}

export async function resetPassword(token: string, newPassword: string): Promise<boolean> {
  const user = await queryOne<{ id: string; reset_expires: Date }>(
    'SELECT id, reset_expires FROM users WHERE reset_token = ?',
    [token]
  )
  
  if (!user) return false
  
  if (new Date(user.reset_expires) < new Date()) {
    return false
  }
  
  const passwordHash = await hashPassword(newPassword)
  
  await execute(
    'UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?',
    [passwordHash, user.id]
  )
  
  return true
}

// Change Password (for authenticated users)
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  const user = await queryOne<{ password_hash: string }>(
    'SELECT password_hash FROM users WHERE id = ?',
    [userId]
  )
  
  if (!user) return false
  
  // Verify current password
  const passwordValid = await verifyPassword(currentPassword, user.password_hash)
  if (!passwordValid) {
    return false
  }
  
  const newPasswordHash = await hashPassword(newPassword)
  
  await execute(
    'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [newPasswordHash, userId]
  )
  
  return true
}

// Refresh token with updated profile info
export async function refreshAuthToken(): Promise<string | null> {
  const currentUser = await getCurrentUser()
  if (!currentUser) return null
  
  // Get updated profile ID
  let profileId: string | undefined
  if (currentUser.role === 'student') {
    const profile = await queryOne<{ id: string }>(
      'SELECT id FROM student_profiles WHERE user_id = ?',
      [currentUser.id]
    )
    profileId = profile?.id
  } else if (currentUser.role === 'employer') {
    const profile = await queryOne<{ id: string }>(
      'SELECT id FROM employer_profiles WHERE user_id = ?',
      [currentUser.id]
    )
    profileId = profile?.id
  }
  
  const authUser: AuthUser = {
    ...currentUser,
    profileId,
  }
  
  return createToken(authUser)
}

// OTP Generation and Verification
function generateOTP(length: number = 6): string {
  const digits = '0123456789'
  let otp = ''
  for (let i = 0; i < length; i++) {
    otp += digits.charAt(Math.floor(Math.random() * 10))
  }
  return otp
}

export async function sendOTP(email: string): Promise<{ success: boolean; otpSent: boolean }> {
  const user = await queryOne<{ id: string; two_factor_enabled: boolean }>(
    'SELECT id, two_factor_enabled FROM users WHERE email = ?',
    [email]
  )
  
  if (!user) {
    throw new Error('User not found')
  }
  
  const otp = generateOTP(6)
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  
  // Store OTP in database
  await execute(
    'UPDATE users SET two_factor_otp = ?, two_factor_otp_expiry = ? WHERE id = ?',
    [otp, otpExpiry, user.id]
  )
  
  // TODO: Send OTP via email (integrate with email service like SendGrid, Nodemailer, etc.)
  // For now, we'll just log it to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`OTP for ${email}: ${otp}`)
  }
  
  return { success: true, otpSent: true }
}

export async function verifyOTP(email: string, otp: string): Promise<boolean> {
  const user = await queryOne<{ id: string; two_factor_otp: string | null; two_factor_otp_expiry: Date | null }>(
    'SELECT id, two_factor_otp, two_factor_otp_expiry FROM users WHERE email = ?',
    [email]
  )
  
  if (!user || !user.two_factor_otp) {
    throw new Error('OTP not found. Please request a new OTP.')
  }
  
  if (user.two_factor_otp_expiry && new Date(user.two_factor_otp_expiry) < new Date()) {
    throw new Error('OTP has expired. Please request a new OTP.')
  }
  
  if (user.two_factor_otp !== otp) {
    throw new Error('Invalid OTP. Please try again.')
  }
  
  // Clear OTP after successful verification
  await execute(
    'UPDATE users SET two_factor_otp = NULL, two_factor_otp_expiry = NULL WHERE id = ?',
    [user.id]
  )
  
  return true
}

export async function enableTwoFactor(userId: string): Promise<void> {
  await execute(
    'UPDATE users SET two_factor_enabled = TRUE WHERE id = ?',
    [userId]
  )
}

export async function disableTwoFactor(userId: string): Promise<void> {
  await execute(
    'UPDATE users SET two_factor_enabled = FALSE, two_factor_otp = NULL, two_factor_otp_expiry = NULL WHERE id = ?',
    [userId]
  )
}

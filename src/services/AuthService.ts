import { UserModel, User } from '../db/models';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'locus-forge-secret-key-change-in-production';

export interface AuthResponse {
  user: Omit<User, 'password_hash'>;
  token: string;
}

export class AuthService {
  static signup(name: string, email: string, password: string): AuthResponse {
    // Check if user already exists
    const existing = UserModel.findByEmail(email);
    if (existing) {
      throw new Error('Email already in use');
    }

    // Validate input
    if (!name || name.length < 2) {
      throw new Error('Name must be at least 2 characters');
    }
    if (!email || !email.includes('@')) {
      throw new Error('Invalid email address');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    // Create user
    const user = UserModel.create(name, email, password);

    // Generate token
    const token = this.generateToken(user.id);

    // Return user without password hash
    const { password_hash, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  static signin(email: string, password: string): AuthResponse {
    // Find user
    const user = UserModel.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isValid = UserModel.verifyPassword(password, user.password_hash);
    if (!isValid) {
      throw new Error('Invalid email or password');
    }

    // Generate token
    const token = this.generateToken(user.id);

    // Return user without password hash
    const { password_hash, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  static verifyToken(token: string): string | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
      return decoded.userId;
    } catch {
      return null;
    }
  }

  static generateToken(userId: string): string {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
  }

  static getCurrentUser(token: string): Omit<User, 'password_hash'> | null {
    const userId = this.verifyToken(token);
    if (!userId) return null;

    const user = UserModel.findById(userId);
    if (!user) return null;

    const { password_hash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

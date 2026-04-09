import { prisma } from "../../lib/prisma";
import { hashPassword, comparePassword, signToken } from "../../lib/utils";
import { RegisterInput, LoginInput } from "./auth.schema";

export class AuthService {
  /**
   * Register a new user
   */
  static async register(data: RegisterInput) {
    const { email, password, name } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error("Email này đã được đăng ký. Bạn có muốn đăng nhập không?");
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    });

    // Sign token
    const token = signToken({ userId: user.id, email: user.email });

    return { user, token };
  }

  /**
   * Login a user with brute-force protection
   */
  static async login(data: LoginInput) {
    const { email, password } = data;

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new Error("Email hoặc mật khẩu không chính xác");
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMinutes = Math.ceil(
        (user.lockedUntil.getTime() - new Date().getTime()) / 60000
      );
      throw new Error(`Tài khoản đã bị khóa tạm thời. Vui lòng thử lại sau ${remainingMinutes} phút.`);
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
      // Increment failed attempts
      const newFailedAttempts = user.failedLoginAttempts + 1;
      let updateData: any = { failedLoginAttempts: newFailedAttempts };

      if (newFailedAttempts >= 5) {
        // Lock account for 15 minutes
        updateData.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
        updateData.failedLoginAttempts = 0; // Reset after locking
      }

      await prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });

      if (newFailedAttempts >= 5) {
        throw new Error("Đăng nhập sai quá 5 lần. Tài khoản bị khóa 15 phút.");
      } else {
        throw new Error("Email hoặc mật khẩu không chính xác");
      }
    }

    // Successful login: Reset failed attempts and clear lockout
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });

    // Sign token
    const token = signToken({ userId: user.id, email: user.email });

    // Exclude password from return
    const { passwordHash: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  /**
   * Get current user info by ID
   */
  static async getCurrentUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
        workspaceMembers: {
          include: {
            workspace: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error("Người dùng không tồn tại");
    }

    return user;
  }
}

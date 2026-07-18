import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyPassword } from 'better-auth/crypto';
import { signJWT } from '@/lib/jwt';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // 1. Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // 2. Check if the user is an admin
    if (user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Access denied: Administrator role required' },
        { status: 403 }
      );
    }

    // 3. Check if user is locked or inactive
    if (user.isLocked || !user.isActive) {
      return NextResponse.json(
        { error: 'Account is locked or inactive. Please contact support.' },
        { status: 403 }
      );
    }

    // 4. Find the account credentials
    const account = await prisma.account.findFirst({
      where: {
        userId: user.id,
        providerId: 'credential',
      },
    });

    if (!account || !account.password) {
      return NextResponse.json(
        { error: 'Invalid credentials or no password set for this account' },
        { status: 401 }
      );
    }

    // 5. Verify the password
    const isPasswordValid = await verifyPassword({
      password,
      hash: account.password,
    });

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // 6. Sign JWT
    const token = await signJWT({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // 7. Create Response and Set HTTP-only Cookie
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    response.cookies.set({
      name: 'admin_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24, // 24 hours
    });

    // Log the successful login
    await prisma.auditLog.create({
      data: {
        action: 'ADMIN_LOGIN_SUCCESS',
        entityType: 'user',
        entityId: user.id,
        actorId: user.id,
        newValue: `Admin logged in successfully: ${user.email}`,
      },
    });

    return response;
  } catch (error: any) {
    console.error('Login API error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Resend } from 'resend';
import prisma from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { email, password, fullName, company } = await req.json();

    if (!email || !password || !fullName || !company) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verifyToken = crypto.randomBytes(32).toString('hex');

    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        company,
        verifyToken,
      },
    });

    // Send verification email
    const resend = new Resend(process.env.RESEND_API_KEY!);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verifyLink = `${appUrl}/api/auth/verify?token=${verifyToken}`;

    try {
      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
        to: email,
        subject: 'Action Required: Confirm your dashboard access',
        text: `Hi ${fullName},

Thanks for creating an account with us. We just need to quickly verify this email address to activate your dashboard access for ${company}.

Please copy and paste the following link into your browser to confirm your email:
${verifyLink}

If you didn't create this account, please ignore this message.

Best regards,
The Engineering Team`,
      });
    } catch (emailError: any) {
      console.error('Failed to send verification email:', emailError.message);
      // We continue even if the email fails so the user can verify via the console link
    }

    // Log the link for easy local testing
    console.log('\n--- VERIFICATION LINK ---');
    console.log(verifyLink);
    console.log('-------------------------\n');

    return NextResponse.json({ 
      success: true, 
      message: 'Registration successful. Check your email or terminal for the verification link.',
      ...(process.env.NODE_ENV !== 'production' && { verifyLink })
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const clerkUser = await currentUser();

    const user = await prisma.user.upsert({
      where: { clerkId: userId },
      update: {
        email: clerkUser?.emailAddresses?.[0]?.emailAddress,
        username: clerkUser?.username || clerkUser?.firstName || clerkUser?.emailAddresses?.[0]?.emailAddress?.split('@')[0],
        imageUrl: clerkUser?.imageUrl,
      },
      create: {
        clerkId: userId,
        email: clerkUser?.emailAddresses?.[0]?.emailAddress,
        username: clerkUser?.username || clerkUser?.firstName || clerkUser?.emailAddresses?.[0]?.emailAddress?.split('@')[0],
        imageUrl: clerkUser?.imageUrl,
      },
      include: { team: true },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error('user/sync error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

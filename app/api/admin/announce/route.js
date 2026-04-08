import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const allUsers = await prisma.user.findMany({ select: { id: true } });

    const notifications = await prisma.$transaction(
      allUsers.map((u) =>
        prisma.notification.create({
          data: {
            userId: u.id,
            message: '🏏 Playing XI has been announced! Check the match lineup.',
          },
        })
      )
    );

    // Emit to all connected sockets
    if (global.io) {
      notifications.forEach((n) => {
        global.io.emit('notification', n);
      });
    }

    return NextResponse.json({ ok: true, count: notifications.length });
  } catch (error) {
    console.error('admin/announce error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

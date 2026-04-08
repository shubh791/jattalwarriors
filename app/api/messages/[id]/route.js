import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

const EDIT_WINDOW_MS = 30 * 60 * 1000;

export async function PATCH(request, context) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const params = await context.params;
    const id = params?.id;
    if (!id) {
      return NextResponse.json({ error: 'Message id required' }, { status: 400 });
    }

    const body = await request.json();
    const content = body?.content?.trim();
    if (!content) {
      return NextResponse.json({ error: 'content required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const message = await prisma.message.findUnique({
      where: { id },
      include: { room: true },
    });

    if (!message) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }

    if (message.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const age = Date.now() - new Date(message.createdAt).getTime();
    if (age > EDIT_WINDOW_MS) {
      return NextResponse.json(
        { error: 'Edit window expired (30 minutes)' },
        { status: 403 },
      );
    }

    const updated = await prisma.message.update({
      where: { id },
      data: { content },
      include: {
        user: { include: { team: true } },
        room: true,
      },
    });

    if (global.io) {
      global.io.to(updated.room.name).emit('message-updated', updated);
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error('messages PATCH error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}

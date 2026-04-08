import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { expectedTeamRoomFromTeamName } from "@/lib/teamRoomSlug";

function isTeamRoom(roomName) {
  return roomName.startsWith("team-");
}

export async function GET(request) {
  try {
    const { userId } = await auth();

    const { searchParams } = new URL(request.url);
    const roomName = searchParams.get("roomId");

    if (!roomName) {
      return NextResponse.json(
        { error: "roomId required" },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      include: { team: true },
    });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ✅ FIXED ACCESS CONTROL
    if (isTeamRoom(roomName)) {
      if (!user.team) {
        return NextResponse.json(
          { error: "Join a team to access this chat" },
          { status: 403 }
        );
      }

      const expectedRoom = expectedTeamRoomFromTeamName(user.team.name);

      if (!expectedRoom || roomName !== expectedRoom) {
        return NextResponse.json(
          { error: "Access denied to this team chat" },
          { status: 403 }
        );
      }
    }

    const room = await prisma.room.findUnique({
      where: { name: roomName },
    });

    if (!room) {
      return NextResponse.json([]);
    }

    const messages = await prisma.message.findMany({
      where: { roomId: room.id },
      include: {
        user: {
          include: { team: true },
        },
      },
      orderBy: { createdAt: "asc" },
      take: 100,
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error("messages GET error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { content, roomId: roomName } = body;

    if (!content?.trim() || !roomName) {
      return NextResponse.json(
        { error: "content and roomId required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      include: { team: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // ✅ FIXED ACCESS CONTROL
    if (isTeamRoom(roomName)) {
      if (!user.team) {
        return NextResponse.json(
          { error: "Join a team to send messages here" },
          { status: 403 }
        );
      }

      const expectedRoom = expectedTeamRoomFromTeamName(user.team.name);

      if (!expectedRoom || roomName !== expectedRoom) {
        return NextResponse.json(
          { error: "Cannot send message to another team" },
          { status: 403 }
        );
      }
    }

    let room = await prisma.room.findUnique({
      where: { name: roomName },
    });

    if (!room) {
      room = await prisma.room.create({
        data: { name: roomName },
      });
    }

    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        roomId: room.id,
        userId: user.id,
      },
      include: {
        user: {
          include: { team: true },
        },
        room: true,
      },
    });

    if (global.io) {
      global.io.to(room.name).emit("receive-message", message);
    }

    return NextResponse.json(message);
  } catch (error) {
    console.error("messages POST error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
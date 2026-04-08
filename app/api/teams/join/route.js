import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { teamId } = await request.json();

    if (!teamId) {
      return NextResponse.json(
        { error: "teamId required" },
        { status: 400 }
      );
    }

    // ✅ Check team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      return NextResponse.json(
        { error: "Team not found" },
        { status: 404 }
      );
    }

    // ✅ Prevent duplicate join (optional but clean)
    const existingUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (existingUser?.teamId === teamId) {
      return NextResponse.json({
        message: "Already in this team",
      });
    }

    // ✅ Update user team
    await prisma.user.update({
      where: { clerkId: userId },
      data: { teamId },
    });

    // 🔥 KEY FIX: return updated team with count
    const updatedTeam = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        _count: {
          select: { users: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      team: updatedTeam, // ✅ clean structure
    });
  } catch (error) {
    console.error("teams/join error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
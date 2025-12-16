import { NextResponse } from "next/server";
import { prisma } from "@/libs/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: { lessonId: string } }
) {
  try {
    const lessonId = params.lessonId?.trim();

    if (!lessonId) {
      return NextResponse.json(
        { success: false, message: "Lesson ID is required" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { userId, completed } = body;

    if (!userId || typeof completed !== "boolean") {
      return NextResponse.json(
        { success: false, message: "Invalid input" },
        { status: 400 }
      );
    }

    const updated = await prisma.studentProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: {
        completed,
        lastAccessed: new Date(),
      },
      create: {
        userId,
        lessonId,
        completed,
      },
      select: {
        id: true,
        userId: true,
        lessonId: true,
        completed: true,
        lastAccessed: true,
      },
    });

    return NextResponse.json(
      { success: true, progress: updated },
      { status: 200 }
    );
  } catch (err) {
    console.error("PATCH /api/lessons/[lessonId]/progress error:", err);

    return NextResponse.json(
      { success: false, message: "Failed to update progress" },
      { status: 500 }
    );
  }
}

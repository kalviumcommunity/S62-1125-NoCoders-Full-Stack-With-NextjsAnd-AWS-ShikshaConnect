import { NextResponse } from "next/server";
import { prisma } from "@/libs/prisma";

export async function GET(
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

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        resources: {
          select: {
            id: true,
            type: true,
            title: true,
            url: true,
            size: true,
          },
        },
        module: {
          select: {
            id: true,
            title: true,
            course: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json(
        { success: false, message: "Lesson not found" },
        { status: 404 }
      );
    }

    // Format final response
    const formattedLesson = {
      id: lesson.id,
      title: lesson.title,
      duration: lesson.duration,
      videoUrl: lesson.videoUrl,
      notes: lesson.notes,
      transcript: lesson.transcript,
      summary: lesson.summary,
      downloadable: lesson.downloadable,
      createdAt: lesson.createdAt,

      resources: lesson.resources,

      module: {
        id: lesson.module.id,
        title: lesson.module.title,
        course: {
          id: lesson.module.course.id,
          title: lesson.module.course.title,
        },
      },
    };

    return NextResponse.json(
      { success: true, lesson: formattedLesson },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/lessons/[lessonId] error:", err);

    return NextResponse.json(
      { success: false, message: "Failed to fetch lesson" },
      { status: 500 }
    );
  }
}

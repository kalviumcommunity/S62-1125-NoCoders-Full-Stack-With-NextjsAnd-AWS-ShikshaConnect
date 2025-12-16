import { NextResponse } from "next/server";
import { prisma } from "@/libs/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const courseId = params?.id?.trim();

    if (!courseId) {
      return NextResponse.json(
        { success: false, message: "Course ID is required" },
        { status: 400 }
      );
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          include: {
            lessons: {
              select: {
                id: true,
                title: true,
                duration: true,
              },
            },
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json(
        { success: false, message: "Course not found" },
        { status: 404 }
      );
    }

    // FINAL — Clean response based ONLY on your Prisma schema
    const formattedCourse = {
      id: course.id,
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      duration: course.duration,
      teacherName: course.teacherName,
      teacherBio: course.teacherBio,
      offlineAvailable: course.offlineAvailable,
      createdAt: course.createdAt,

      modules: course.modules.map((mod) => ({
        id: mod.id,
        title: mod.title,
        duration: mod.duration,

        lessons: mod.lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          duration: lesson.duration,
        })),
      })),
    };

    return NextResponse.json(
      {
        success: true,
        course: formattedCourse,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/courses/[id] error:", err);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred while fetching the course",
      },
      { status: 500 }
    );
  }
}

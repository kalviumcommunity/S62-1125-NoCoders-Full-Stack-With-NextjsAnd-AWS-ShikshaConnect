import { NextResponse } from "next/server";
import { prisma } from "@/libs/prisma";

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        level: true,
        duration: true,
        teacherName: true,
        teacherBio: true,
        offlineAvailable: true,
        createdAt: true,

        // Only count modules; do NOT load lessons here
        modules: {
          select: { id: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formatted = courses.map((course) => ({
      ...course,
      moduleCount: course.modules.length,
      modules: undefined, // remove modules array from output
    }));

    return NextResponse.json(
      {
        success: true,
        courses: formatted,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/courses error:", err);

    return NextResponse.json(
      { success: false, message: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}

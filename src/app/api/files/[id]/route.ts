import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { readUpload } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = await prisma.mediaFile.findUnique({
    where: { id },
    include: { submissionFiles: { include: { submission: true } }, practiceFiles: { include: { practice: true } }, blocks: true },
  });

  if (!file) return new NextResponse("Not found", { status: 404 });

  const user = await getSessionUser();
  const isTeacher = user && user.role !== "STUDENT";

  if (file.kind === "submission") {
    const allowed = isTeacher || file.submissionFiles.some((item) => item.submission.userId === user?.id);
    if (!allowed) return new NextResponse("Forbidden", { status: 403 });
  } else if (file.kind === "practice") {
    if (!user) return new NextResponse("Unauthorized", { status: 401 });
  } else if (file.kind === "topic") {
    // public theory media
  } else {
    if (!user) return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const data = await readUpload(file.storedName);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Length": String(file.size),
        "Content-Disposition": `inline; filename="${encodeURIComponent(file.filename)}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return new NextResponse("File not found", { status: 404 });
  }
}

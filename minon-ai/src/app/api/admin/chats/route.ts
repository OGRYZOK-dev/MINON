import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth/jwt";

// Basic middleware check for admin/mod/support
async function checkAdminAuth(req: NextRequest) {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  const payload = verifyToken(token) as any;
  if (!payload || !["SUPPORT", "MODERATOR", "SUPERADMIN"].includes(payload.role)) return null;
  return payload;
}

export async function GET(req: NextRequest) {
  const auth = await checkAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const chats = await prisma.chat.findMany({
      include: {
        user: { select: { username: true } },
        _count: { select: { messages: true } }
      },
      orderBy: { updatedAt: 'desc' },
      take: 50 // Limit for performance in admin view
    });
    return NextResponse.json({ chats });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

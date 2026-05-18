import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth/jwt";

// Basic middleware check for admin/mod
async function checkAdminAuth(req: NextRequest) {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  const payload = verifyToken(token) as any;
  if (!payload || !["MODERATOR", "SUPERADMIN"].includes(payload.role)) return null;
  return payload;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await checkAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (await params).id;

  try {
    const { amount, action } = await req.json(); // action: 'add' or 'remove'

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const newBalance = action === 'add' ? user.miCoinBalance + amount : Math.max(0, user.miCoinBalance - amount);

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { miCoinBalance: newBalance }
    });

    return NextResponse.json({ success: true, miCoinBalance: updatedUser.miCoinBalance });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

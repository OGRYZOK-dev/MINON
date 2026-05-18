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

export async function GET(req: NextRequest) {
  const auth = await checkAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const tiers = await prisma.tier.findMany();
    return NextResponse.json({ tiers });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await checkAdminAuth(req);
  if (!auth || auth.role !== "SUPERADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const tier = await prisma.tier.create({
      data: {
        name: body.name,
        color: body.color,
        modelsAllowed: body.modelsAllowed || [],
        resetInterval: body.resetInterval,
        requestLimit: body.requestLimit,
        priceInMiCoin: body.priceInMiCoin,
      }
    });
    return NextResponse.json({ tier });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

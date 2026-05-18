import { MainLayout } from "@/components/layout/MainLayout";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth/jwt";

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const chatId = (await params).id;
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
     redirect("/");
  }

  const payload = verifyToken(token);
  if (!payload) {
     redirect("/");
  }

  const userId = (payload as any).userId;

  const chat = await prisma.chat.findUnique({
     where: { id: chatId },
     include: {
        messages: {
           orderBy: { createdAt: "asc" }
        }
     }
  });

  if (!chat || chat.userId !== userId) {
     redirect("/");
  }

  return (
    <MainLayout>
      <ChatInterface
         chatId={chat.id}
         initialMessages={chat.messages.map((m: any) => ({
            id: m.id,
            role: m.role as "user" | "assistant",
            content: m.content,
            modelUsed: m.modelUsed || undefined
         }))}
      />
    </MainLayout>
  );
}

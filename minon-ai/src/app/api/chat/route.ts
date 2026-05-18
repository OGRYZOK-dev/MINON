import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth/jwt";

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("auth_token")?.value;
    const userPayload = token ? verifyToken(token) : null;
    const userId = userPayload ? (userPayload as any).userId : null;

    const { messages, modelId, chatId } = await req.json();

    if (!process.env.ONLYSQ_API_KEY) {
      throw new Error("ONLYSQ_API_KEY is not configured");
    }

    // Basic tier checking stub. In a full implementation, you'd check rate limits and allowed models here
    // based on the user's tier in the DB.

    const apiUrl = "https://api.onlysq.ru/v1/chat/completions";

    const formattedMessages = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.ONLYSQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: modelId || "gpt-3.5-turbo",
        messages: formattedMessages,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("OnlySQ API Error:", errorData);
      return NextResponse.json({ error: "Failed to communicate with AI API" }, { status: response.status });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "No response generated.";

    let currentChatId = chatId;
    if (userId) {
       if (!currentChatId) {
          const userMessageContent = messages[messages.length - 1].content;
          const title = userMessageContent.substring(0, 50) + (userMessageContent.length > 50 ? "..." : "");
          const newChat = await prisma.chat.create({
             data: {
                userId,
                title,
                messages: {
                   create: [
                      { role: "user", content: userMessageContent },
                      { role: "assistant", content: reply, modelUsed: modelId }
                   ]
                }
             }
          });
          currentChatId = newChat.id;
       } else {
          const userMessageContent = messages[messages.length - 1].content;
          await prisma.message.createMany({
             data: [
                { chatId: currentChatId, role: "user", content: userMessageContent },
                { chatId: currentChatId, role: "assistant", content: reply, modelUsed: modelId }
             ]
          });
       }
    }

    return NextResponse.json({ reply, chatId: currentChatId });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

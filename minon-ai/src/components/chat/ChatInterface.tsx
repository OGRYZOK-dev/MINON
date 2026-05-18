"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { models } from "@/data/models";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  modelUsed?: string;
}

interface ChatInterfaceProps {
  initialModelId?: string | null;
  chatId?: string;
  initialMessages?: Message[];
}

export function ChatInterface({ initialModelId, chatId, initialMessages = [] }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  const modelInfo = models.find(m => m.id === initialModelId) || models[0];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          modelId: initialModelId,
          chatId,
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.reply || "No response.",
        modelUsed: modelInfo.name,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (!chatId && data.chatId && isAuthenticated) {
        window.history.replaceState(null, '', `/c/${data.chatId}`);
      }

    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full p-4 relative">
      <div className="flex-1 overflow-hidden mb-4 rounded-xl glass">
        <ScrollArea className="h-full p-4" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground flex-col gap-2">
              <span className="text-xl font-semibold">Start chatting with {modelInfo.name}</span>
              <span className="text-sm">Messages will appear here.</span>
              {!isAuthenticated && (
                <span className="text-xs text-yellow-500 mt-2">Sign in to save your chat history.</span>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      msg.role === "user" ? "bg-primary text-primary-foreground" : "glass"
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-sm">{msg.content}</div>
                  </div>
                  {msg.role === "assistant" && msg.modelUsed && (
                    <span className="text-xs text-muted-foreground mt-1 ml-1">{msg.modelUsed}</span>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Thinking...</span>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </div>

      <div className="glass rounded-xl p-2 flex items-end gap-2 shrink-0">
        <Button variant="ghost" size="icon" className="shrink-0 mb-1">
          <Paperclip className="h-5 w-5" />
          <span className="sr-only">Attach file</span>
        </Button>
        <Textarea
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="min-h-[50px] max-h-[200px] resize-none border-0 focus-visible:ring-0 bg-transparent py-3"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <Button size="icon" className="shrink-0 mb-1" onClick={handleSubmit} disabled={!input.trim() || isLoading}>
          <Send className="h-4 w-4" />
          <span className="sr-only">Send</span>
        </Button>
      </div>
    </div>
  );
}

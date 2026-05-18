"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Search, MessageSquare, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import axios from "axios";

export function Sidebar() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [chats, setChats] = useState<any[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      axios.get("/api/chats").then(res => {
        if (res.data.chats) {
           setChats(res.data.chats);
        }
      }).catch(console.error);
    } else {
      setChats([]);
    }
  }, [isAuthenticated]);

  return (
    <aside className="glass hidden w-64 flex-col border-r lg:flex h-[calc(100vh-3.5rem)]">
      <div className="p-4 flex flex-col gap-4">
        <Button className="w-full justify-start gap-2" variant="default" onClick={() => router.push("/")}>
          <Plus size={16} />
          New Chat
        </Button>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search chats..."
            className="w-full bg-background pl-8"
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-1 p-2">
          {chats.map((chat) => (
            <Button
              key={chat.id}
              variant="ghost"
              className="w-full justify-start gap-2 font-normal text-left truncate"
              onClick={() => router.push(`/c/${chat.id}`)}
            >
              <MessageSquare size={16} className="shrink-0" />
              <span className="truncate">{chat.title}</span>
            </Button>
          ))}
          {!isAuthenticated && (
             <div className="p-4 text-sm text-muted-foreground text-center">
               Sign in to save chat history
             </div>
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}

"use client";

import { Suspense } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { useSearchParams } from "next/navigation";

function ChatContent() {
  const searchParams = useSearchParams();
  const modelId = searchParams.get("model");

  return <ChatInterface initialModelId={modelId} />;
}

export default function NewChatPage() {
  return (
    <MainLayout>
      <Suspense fallback={<div>Loading...</div>}>
        <ChatContent />
      </Suspense>
    </MainLayout>
  );
}

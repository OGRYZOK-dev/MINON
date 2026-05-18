"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getFamilies, getTypesByFamily, getModelsByType, AIModel } from "@/data/models";
import { ArrowLeft, Cpu, Layers } from "lucide-react";
import { useRouter } from "next/navigation";

export function ModelSelection() {
  const router = useRouter();
  const [selectedFamily, setSelectedFamily] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const families = getFamilies();

  const handleStartChat = (model: AIModel) => {
    router.push(`/c/new?model=${model.id}`);
  };

  if (selectedType) {
    const availableModels = getModelsByType(selectedType);
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSelectedType(null)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-2xl font-bold tracking-tight">{selectedType} Versions</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableModels.map((model) => (
            <Card key={model.id} className="glass cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => handleStartChat(model)}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu className="h-5 w-5" />
                  {model.name}
                </CardTitle>
                <CardDescription>Start a new chat with {model.name}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (selectedFamily) {
    const types = getTypesByFamily(selectedFamily);
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSelectedFamily(null)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-2xl font-bold tracking-tight">{selectedFamily} Models</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {types.map((type) => (
            <Card key={type} className="glass cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setSelectedType(type)}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="h-5 w-5" />
                  {type}
                </CardTitle>
                <CardDescription>View all {type} versions</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Welcome to MINON AI</h1>
        <p className="text-muted-foreground">Select a model family to begin your conversation</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {families.map((family) => (
          <Card key={family} className="glass cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setSelectedFamily(family)}>
            <CardHeader>
              <CardTitle className="text-xl">{family}</CardTitle>
              <CardDescription>Explore {family} models</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { AuthModal } from "@/components/auth/AuthModal";

export function Header() {
  const { setTheme, theme } = useTheme();

  return (
    <header className="glass sticky top-0 z-50 flex h-14 items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-2">
        <span className="text-xl font-bold tracking-tight">MINON AI</span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
        <AuthModal />
      </div>
    </header>
  );
}

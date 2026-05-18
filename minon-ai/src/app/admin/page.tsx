"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, Coins, Settings } from "lucide-react";
import { UserManagement } from "@/components/admin/UserManagement";
import { ChatModeration } from "@/components/admin/ChatModeration";
import { MiCoinManagement } from "@/components/admin/MiCoinManagement";
import { TierManagement } from "@/components/admin/TierManagement";

export default function AdminPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !["MODERATOR", "SUPERADMIN"].includes(user?.role || "")) {
        router.push("/");
      }
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading || !isAuthenticated) return null;

  return (
    <MainLayout>
      <div className="container mx-auto p-6 max-w-6xl h-full flex flex-col space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, chats, tiers, and MiCoins.</p>
        </div>

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
            <TabsTrigger value="users" className="gap-2"><Users size={16} /> Users</TabsTrigger>
            <TabsTrigger value="chats" className="gap-2"><Shield size={16} /> Chats</TabsTrigger>
            <TabsTrigger value="micoins" className="gap-2"><Coins size={16} /> MiCoins</TabsTrigger>
            <TabsTrigger value="tiers" className="gap-2"><Settings size={16} /> Tiers</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="pt-4">
            <Card className="glass border-none">
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>View and manage all registered users.</CardDescription>
              </CardHeader>
              <CardContent>
                <UserManagement />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="chats" className="pt-4">
            <Card className="glass border-none">
              <CardHeader>
                <CardTitle>Chat Moderation</CardTitle>
                <CardDescription>Monitor and moderate user chats.</CardDescription>
              </CardHeader>
              <CardContent>
                 <ChatModeration />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="micoins" className="pt-4">
            <Card className="glass border-none">
              <CardHeader>
                <CardTitle>MiCoin System</CardTitle>
                <CardDescription>Manage MiCoin issuance and revocation.</CardDescription>
              </CardHeader>
              <CardContent>
                <MiCoinManagement />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tiers" className="pt-4">
            <Card className="glass border-none">
              <CardHeader>
                <CardTitle>Tier Management</CardTitle>
                <CardDescription>Configure subscription tiers and limits.</CardDescription>
              </CardHeader>
              <CardContent>
                <TierManagement />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}

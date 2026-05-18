"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export function ChatModeration() {
  const [chats, setChats] = useState<any[]>([]);

  useEffect(() => {
    axios.get("/api/admin/chats")
      .then(res => setChats(res.data.chats))
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Messages</TableHead>
            <TableHead>Last Updated</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {chats.map(c => (
            <TableRow key={c.id}>
              <TableCell className="font-medium truncate max-w-[200px]">{c.title}</TableCell>
              <TableCell>{c.user.username}</TableCell>
              <TableCell>{c._count.messages}</TableCell>
              <TableCell>{new Date(c.updatedAt).toLocaleString()}</TableCell>
              <TableCell>
                 <Button variant="outline" size="sm">View</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

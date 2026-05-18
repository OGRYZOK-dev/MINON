"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function MiCoinManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [amounts, setAmounts] = useState<Record<string, number>>({});

  const fetchUsers = () => {
    axios.get("/api/admin/users")
      .then(res => setUsers(res.data.users))
      .catch(console.error);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdate = async (userId: string, action: 'add' | 'remove') => {
    const amount = amounts[userId] || 0;
    if (amount <= 0) return;

    try {
      await axios.post(`/api/admin/users/${userId}/micoins`, { amount: Number(amount), action });
      fetchUsers();
      setAmounts(prev => ({...prev, [userId]: 0}));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Username</TableHead>
            <TableHead>Current Balance</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map(u => (
            <TableRow key={u.id}>
              <TableCell>{u.username}</TableCell>
              <TableCell>{u.miCoinBalance}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  className="w-24"
                  value={amounts[u.id] || ''}
                  onChange={(e) => setAmounts(prev => ({...prev, [u.id]: parseInt(e.target.value)}))}
                />
              </TableCell>
              <TableCell className="space-x-2">
                 <Button variant="outline" size="sm" onClick={() => handleUpdate(u.id, 'add')}>Add</Button>
                 <Button variant="destructive" size="sm" onClick={() => handleUpdate(u.id, 'remove')}>Revoke</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TierManagement() {
  const [tiers, setTiers] = useState<any[]>([]);
  const [newTierName, setNewTierName] = useState("");

  const fetchTiers = () => {
    axios.get("/api/admin/tiers")
      .then(res => setTiers(res.data.tiers))
      .catch(console.error);
  };

  useEffect(() => {
    fetchTiers();
  }, []);

  const handleCreate = async () => {
    if (!newTierName) return;
    try {
      await axios.post("/api/admin/tiers", {
        name: newTierName,
        resetInterval: 3600, // 1 hour default
        requestLimit: 100,
        priceInMiCoin: 10
      });
      fetchTiers();
      setNewTierName("");
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 mb-4">
         <Input
            placeholder="New Tier Name"
            value={newTierName}
            onChange={(e) => setNewTierName(e.target.value)}
            className="w-48"
         />
         <Button onClick={handleCreate}>Create Tier</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Req. Limit</TableHead>
            <TableHead>Reset (sec)</TableHead>
            <TableHead>Price (MiCoin)</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tiers.map(t => (
            <TableRow key={t.id}>
              <TableCell className="font-bold">{t.name}</TableCell>
              <TableCell>{t.requestLimit}</TableCell>
              <TableCell>{t.resetInterval}</TableCell>
              <TableCell>{t.priceInMiCoin || 'Free'}</TableCell>
              <TableCell>
                 <Button variant="outline" size="sm">Edit</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

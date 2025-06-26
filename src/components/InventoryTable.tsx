"use client";

import React, { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "./ui/input";
import { Combobox } from "./ui/combo-box";
import { Search, Pencil, Trash2 } from "lucide-react";
import { getPlants } from "@/actions/plant.action";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { editPlant, deletePlant } from "@/actions/plant.action";

type Plant = {
  id: string;
  name: string;
  description?: string | null;
  category: string;
  waterAmountPerDay: number;
  imageUrl?: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

function toPlant(p: Record<string, unknown>): Plant {
  return {
    id: p.id as string,
    name: p.name as string,
    description: (p.description as string) ?? null,
    category: p.category as string,
    waterAmountPerDay: p.waterAmountPerDay as number,
    imageUrl: (p.imageUrl as string) ?? null,
    userId: p.userId as string,
    createdAt: p.createdAt?.toString() ?? "",
    updatedAt: p.updatedAt?.toString() ?? "",
  };
}

function PlantEditForm({
  plant,
  onSuccess,
}: {
  plant: Plant;
  onSuccess: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(plant.name);
  const [description, setDescription] = useState(plant.description || "");
  const [category, setCategory] = useState(plant.category);
  const [waterAmountPerDay, setWaterAmountPerDay] = useState(
    plant.waterAmountPerDay.toString()
  );
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    plant.imageUrl || null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] || null;
    setFile(f);
    if (f) {
      setImagePreview(URL.createObjectURL(f));
    } else {
      setImagePreview(plant.imageUrl || null);
    }
  }

  async function uploadImage(file: File): Promise<string | null> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.url as string;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    let imageUrl = plant.imageUrl || "";
    try {
      if (file) {
        imageUrl = (await uploadImage(file)) || "";
        if (!imageUrl) throw new Error("Image upload failed");
      }
      await editPlant(plant.id, {
        name,
        description,
        category,
        waterAmountPerDay: parseFloat(waterAmountPerDay),
        imageUrl,
      });
      setOpen(false);
      if (onSuccess) onSuccess();
    } catch {
      setError("Failed to update plant.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Pencil className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-lg font-bold">Edit Plant</h2>
          <Input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Combobox value={category} onChange={setCategory} />
          <Input
            placeholder="Water Amount Per Day (L)"
            type="number"
            min="0"
            step="0.01"
            value={waterAmountPerDay}
            onChange={(e) => setWaterAmountPerDay(e.target.value)}
            required
          />
          <div>
            <input type="file" accept="image/*" onChange={handleFileChange} />
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="mt-2 max-h-32 rounded"
              />
            )}
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeletePlantButton({
  plantId,
  onSuccess,
}: {
  plantId: string;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  async function handleDelete() {
    setLoading(true);
    await deletePlant(plantId);
    setLoading(false);
    setConfirm(false);
    onSuccess();
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setConfirm(true)}
        disabled={loading}
      >
        <Trash2 className="w-4 h-4 text-red-500" />
      </Button>
      {confirm && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/80">
          <div className="bg-black p-6 rounded shadow-lg flex flex-col items-center text-white">
            <p className="mb-4">Are you sure you want to delete this plant?</p>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={loading}
              >
                {loading ? "Deleting..." : "Delete"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setConfirm(false)}
                disabled={loading}
                className="text-white border-white"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function InventoryTable() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPlants() {
      setLoading(true);
      const result = await getPlants();
      setPlants((result?.userPlants || []).map(toPlant));
      setLoading(false);
    }
    fetchPlants();
  }, []);

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 py-4">
        <div className="relative max-w-sm w-full">
          <Input
            placeholder="Plant name"
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute h-4 w-4 left-3 top-1/2 transform -translate-y-1/2" />
        </div>
        <Combobox
          value={selectedCategory}
          onChange={(val) => setSelectedCategory(val)}
        />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Image</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="text-center">Category</TableHead>
            <TableHead className="text-center">Water Amount/Day (L)</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={5}>Loading...</TableCell>
            </TableRow>
          ) : plants.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>No plants found.</TableCell>
            </TableRow>
          ) : (
            plants.map((plant) => (
              <TableRow key={plant.id}>
                <TableCell>
                  {plant.imageUrl && (
                    <img
                      src={plant.imageUrl}
                      alt={plant.name}
                      className="h-12 w-12 object-cover rounded"
                    />
                  )}
                </TableCell>
                <TableCell>{plant.name}</TableCell>
                <TableCell className="text-center">{plant.category}</TableCell>
                <TableCell className="text-center">
                  {plant.waterAmountPerDay}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end space-x-4">
                    <PlantEditForm
                      plant={plant}
                      onSuccess={() => window.location.reload()}
                    />
                    <DeletePlantButton
                      plantId={plant.id}
                      onSuccess={() => window.location.reload()}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

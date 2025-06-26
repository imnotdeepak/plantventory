"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combo-box";
import { createPlant } from "@/actions/plant.action";

export default function PlantForm({ onSuccess }: { onSuccess?: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [waterAmountPerDay, setWaterAmountPerDay] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] || null;
    setFile(f);
    if (f) {
      setImagePreview(URL.createObjectURL(f));
    } else {
      setImagePreview(null);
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
    let imageUrl = "";
    try {
      if (file) {
        imageUrl = (await uploadImage(file)) || "";
        if (!imageUrl) throw new Error("Image upload failed");
      }
      await createPlant({
        name,
        description,
        category,
        waterAmountPerDay: parseFloat(waterAmountPerDay),
        imageUrl,
        userId: "placeholder",
      });
      setOpen(false);
      setName("");
      setDescription("");
      setCategory("");
      setWaterAmountPerDay("");
      setFile(null);
      setImagePreview(null);
      if (onSuccess) onSuccess();
    } catch {
      setError("Failed to add plant.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Plant</Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-lg font-bold">Add New Plant</h2>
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
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              required
              style={{ display: "none" }}
            />
            <Button type="button" onClick={() => fileInputRef.current?.click()}>
              {file ? file.name : "Choose Image"}
            </Button>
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
            {loading ? "Adding..." : "Add Plant"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

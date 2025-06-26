"use server";

import { prisma } from "@/lib/prisma";
import { getUserId } from "./user.action";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { stackServerApp } from "@/stack";

// Get all plants with optional search (visible to everyone)
export async function getPlants(searchTerm?: string) {
  try {
    const whereClause: any = {};

    const user = await stackServerApp.getUser();
    if (!user) {
      return { success: true, userPlants: [] };
    }
    whereClause.userId = user.id;

    if (searchTerm) {
      whereClause.name = {
        contains: searchTerm,
        mode: "insensitive",
      };
    }

    const userPlants = await prisma.plant.findMany({
      where: whereClause,
    });

    revalidatePath("/");
    return { success: true, userPlants };
  } catch (error) {
    console.log("Error in getPlants", error);
  }
}

// Get single plant by ID
export async function getPlantById(id: string) {
  return await prisma.plant.findUnique({
    where: { id },
  });
}

export async function createPlant(data: Prisma.PlantCreateInput) {
  console.log("Creating plant:", data);

  try {
    const user = await stackServerApp.getUser();

    if (!user) {
      console.error("Unauthorized create attempt: no user logged in");
      return null; // or throw new Error("Unauthorized")
    }

    const newPlant = await prisma.plant.create({
      data: {
        ...data,
        userId: user.id,
      },
    });

    revalidatePath("/plants");
    return newPlant;
  } catch (error) {
    console.error("Error creating plant:", error);
    throw error;
  }
}

// Update a plant
export async function editPlant(id: string, data: Prisma.PlantUpdateInput) {
  try {
    const currentUserId = await getUserId();

    const updatedPlant = await prisma.plant.update({
      where: { id },
      data: {
        ...data,
        userId: currentUserId,
      },
    });

    revalidatePath("/plants");
    return updatedPlant;
  } catch (error) {
    console.error("Error updating plant:", error);
    throw error;
  }
}

// Delete a plant and clean up any empty orders
export async function deletePlant(id: string) {
  try {
    console.log("Deleting:", id);
    const currentUserId = await getUserId();
    if (!currentUserId) return;

    // Only delete the plant itself
    const deletedPlant = await prisma.plant.delete({
      where: { id },
    });

    revalidatePath("/plants");
    return deletedPlant;
  } catch (error) {
    console.error("Error deleting plant:", error);
    throw error;
  }
}

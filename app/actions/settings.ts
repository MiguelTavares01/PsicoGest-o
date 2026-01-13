"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getPsychologistProfile() {
    // Assuming a single user system, we fetch the first psychologist record
    const profile = await db.psychologist.findFirst();
    return profile;
}

export async function updatePsychologistProfile(data: {
    name: string;
    email: string;
    config_moeda?: string;
}) {
    const existing = await db.psychologist.findFirst();

    if (existing) {
        const updated = await db.psychologist.update({
            where: { id: existing.id },
            data,
        });
        revalidatePath("/settings");
        revalidatePath("/"); // Update sidebar name
        return updated;
    } else {
        const created = await db.psychologist.create({
            data,
        });
        revalidatePath("/settings");
        revalidatePath("/");
        return created;
    }
}

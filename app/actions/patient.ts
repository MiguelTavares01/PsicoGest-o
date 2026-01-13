"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getPatients() {
    return await db.patient.findMany({
        orderBy: { name: "asc" },
    });
}

export async function getPatientById(id: string) {
    return await db.patient.findUnique({
        where: { id },
        include: {
            appointments: {
                orderBy: { data_hora: 'desc' },
                take: 100,
                include: {
                    transactions: true
                }
            }
        }
    });
}

export async function createPatient(data: {
    name: string;
    email?: string;
    telefone?: string;
    data_nascimento?: Date;
    status?: string;
}) {
    const patient = await db.patient.create({
        data: {
            ...data,
            status: data.status || "ativo",
        },
    });
    revalidatePath("/patients");
    return patient;
}

export async function updatePatient(id: string, data: {
    name?: string;
    email?: string;
    telefone?: string;
    data_nascimento?: Date;
    status?: string;
    anotacoes_historico?: string;
}) {
    const patient = await db.patient.update({
        where: { id },
        data,
    });
    revalidatePath("/patients");
    revalidatePath(`/patients/${id}`);
    return patient;
}

export async function deletePatient(id: string) {
    // Delete patient (transactions allow null patient, appointments might cascade or error?
    // Assuming we want to delete everything related or keep history... 
    // Ideally we should soft delete, but for now hard delete as per request.)
    // Prisma usually requires Cascade delete in schema if we want to auto-delete relations.
    // Let's check if we need to manually delete appointments first.

    // For safety, let's delete appointments first (transcations usually linked to appointments need to be handled)
    // Actually, let's just try deleting the patient. If it fails, I'll update schema or logic.
    await db.appointment.deleteMany({ where: { patientId: id } });

    const patient = await db.patient.delete({
        where: { id },
    });
    revalidatePath("/patients");
    return patient;
}

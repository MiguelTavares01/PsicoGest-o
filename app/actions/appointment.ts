"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getAppointments(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate && endDate) {
        where.data_hora = {
            gte: startDate,
            lte: endDate,
        };
    }

    return await db.appointment.findMany({
        where,
        include: {
            patient: true,
        },
        orderBy: {
            data_hora: "asc",
        },
    });
}

export async function createAppointment(data: {
    patientId: string;
    data_hora: Date;
    valor_sessao: number;
    status?: string;
}) {
    // Logic: Check for overlapping appointments
    const existing = await db.appointment.findFirst({
        where: {
            data_hora: data.data_hora, // Exact match or range check? Simplified exact match for now, ideally range
            status: { not: "cancelado" }
        },
    });

    if (existing) {
        throw new Error("Horário indisponível.");
    }

    const appointment = await db.appointment.create({
        data: {
            ...data,
            status: data.status || "agendado",
        },
    });

    revalidatePath("/agenda");
    revalidatePath("/");
    return appointment;
}

export async function updateAppointment(id: string, data: {
    status?: string;
    notas_sessao?: string;
    valor_sessao?: number;
    data_hora?: Date;
}) {
    const appointment = await db.appointment.update({
        where: { id },
        data,
    });

    // If value changed, update associated transaction if it exists
    if (data.valor_sessao) {
        await db.transaction.updateMany({
            where: { appointmentId: id },
            data: { valor: data.valor_sessao }
        });
    }

    revalidatePath("/agenda");
    revalidatePath("/consultations");
    revalidatePath("/finance"); // In case value changes affect potential revenue
    revalidatePath("/"); // Dashboard stats

    return appointment;
}

export async function addSessionNote(id: string, note: string) {
    const appointment = await db.appointment.findUnique({ where: { id } });
    const timestamp = new Date().toLocaleString("pt-BR");
    const newNote = appointment?.notas_sessao
        ? `${appointment.notas_sessao}\n[${timestamp}]: ${note}`
        : `[${timestamp}]: ${note}`;

    return await db.appointment.update({
        where: { id },
        data: { notas_sessao: newNote }
    });
}

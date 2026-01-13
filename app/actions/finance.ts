"use server";

import { db } from "@/lib/db";
import { startOfMonth, endOfMonth, setMonth, setYear } from "date-fns";


export async function getPendingPayments() {
    const pendingAppointments = await db.appointment.findMany({
        where: {
            status: "realizado",
            transactions: {
                none: {} // Appointments with NO attached transactions
            }
        },
        include: {
            patient: true
        },
        orderBy: {
            data_hora: "desc"
        }
    });

    return pendingAppointments;
}

export async function markAsPaid(appointmentId: string) {
    const appointment = await db.appointment.findUnique({
        where: { id: appointmentId },
        include: { patient: true }
    });

    if (!appointment) throw new Error("Consulta não encontrada.");

    // Create a transaction for this appointment
    const transaction = await db.transaction.create({
        data: {
            appointmentId: appointment.id,
            tipo: "entrada",
            valor: appointment.valor_sessao,
            data: new Date(),
            categoria: "consulta",
            descricao: `Pagamento consulta - ${appointment.patient.name}`,
            psychologistId: appointment.psychologistId
        }
    });

    // Revalidate paths to update UI
    // Using simple revalidation string might not catch everything if dynamic, but good enough.
    // Ideally we import revalidatePath.
    const { revalidatePath } = await import("next/cache");
    revalidatePath("/finance");
    revalidatePath("/dashboard");
    revalidatePath("/consultations");

    return transaction;
}

export async function unmarkAsPaid(appointmentId: string) {
    // Delete the transaction associated with this appointment
    // Note: This assumes only one transaction per appointment for simplicity in this context.
    const deleted = await db.transaction.deleteMany({
        where: {
            appointmentId: appointmentId
        }
    });

    const { revalidatePath } = await import("next/cache");
    revalidatePath("/finance");
    revalidatePath("/dashboard");
    revalidatePath("/consultations");

    // Also revalidate the specific patient page if we could, but generic revalidates should cover it or next visit will fetch fresh.

    return deleted;
}

export async function getTransactions(month?: string, type?: string) {
    const currentDate = new Date();
    const currentMonth = month ? parseInt(month) : currentDate.getMonth();
    const currentYear = currentDate.getFullYear(); // Simplified: assume current year, or add year selector

    // date-fns sets 0-index for month
    const date = setYear(setMonth(currentDate, currentMonth), currentYear);
    const start = startOfMonth(date);
    const end = endOfMonth(date);

    const where: any = {
        data: {
            gte: start,
            lte: end,
        },
    };

    if (type && type !== "all") {
        where.tipo = type;
    }

    const transactions = await db.transaction.findMany({
        where,
        orderBy: {
            data: "desc",
        },
        include: {
            appointment: {
                include: {
                    patient: true
                }
            }
        },
    });

    return transactions;
}

export async function getFinancialData(month?: string) {
    const currentDate = new Date();
    const currentMonth = month ? parseInt(month) : currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const date = setYear(setMonth(currentDate, currentMonth), currentYear);
    const start = startOfMonth(date);
    const end = endOfMonth(date);

    // 1. Get all appointments for the month (Potential & Realized Income)
    const appointments = await db.appointment.findMany({
        where: {
            data_hora: {
                gte: start,
                lte: end,
            }
        },
        include: {
            patient: true,
            transactions: true // Check if paid
        },
        orderBy: {
            data_hora: 'desc'
        }
    });

    // 2. Get independent transactions (Expenses or Unlinked Income)
    const transactions = await db.transaction.findMany({
        where: {
            data: {
                gte: start,
                lte: end,
            },
            appointmentId: null // Only independent transactions
        },
        orderBy: {
            data: 'desc'
        }
    });

    return { appointments, transactions };
}

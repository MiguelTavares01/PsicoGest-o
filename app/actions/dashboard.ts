"use server";

import { db } from "@/lib/db";
import { startOfMonth, endOfMonth, subMonths, format } from "date-fns";
import { ptBR } from "date-fns/locale";

export async function getDashboardStats() {
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);

    // Total Revenue (Current Month)
    const revenue = await db.transaction.aggregate({
        _sum: {
            valor: true,
        },
        where: {
            tipo: "entrada",
            data: {
                gte: start,
                lte: end,
            },
        },
    });

    // Total Sessions (Realized, Current Month)
    const sessions = await db.appointment.count({
        where: {
            status: "realizado",
            data_hora: {
                gte: start,
                lte: end,
            },
        },
    });

    // Next Appointment
    const nextAppointment = await db.appointment.findFirst({
        where: {
            status: "agendado",
            data_hora: {
                gte: now,
            },
        },
        orderBy: {
            data_hora: "asc",
        },
        include: {
            patient: true,
        },
    });

    // Pending Payments (Realized but NO Transactions)
    const pendingAppointments = await db.appointment.findMany({
        where: {
            status: "realizado",
            transactions: {
                none: {}
            }
        }
    });
    const pendingAmount = pendingAppointments.reduce((acc, curr) => acc + curr.valor_sessao, 0);

    // Active Patients
    const activePatients = await db.patient.count({
        where: {
            status: "ativo"
        }
    });

    // Recent Activity (Last 5 realized appointments)
    const recentActivity = await db.appointment.findMany({
        where: {
            status: "realizado",
        },
        orderBy: {
            data_hora: "desc",
        },
        take: 5,
        include: {
            patient: true,
        },
    });

    return {
        revenue: revenue._sum.valor || 0,
        sessions,
        nextAppointment,
        pendingAmount,
        activePatients,
        recentActivity,
    };
}

export async function getFinancialChartData() {
    const today = new Date();
    const data = [];

    for (let i = 5; i >= 0; i--) {
        const date = subMonths(today, i);
        const start = startOfMonth(date);
        const end = endOfMonth(date);
        const monthName = format(date, "MMM", { locale: ptBR });

        const income = await db.transaction.aggregate({
            _sum: { valor: true },
            where: {
                tipo: "entrada",
                data: { gte: start, lte: end },
            },
        });

        const expense = await db.transaction.aggregate({
            _sum: { valor: true },
            where: {
                tipo: "saida",
                data: { gte: start, lte: end },
            },
        });

        data.push({
            name: monthName.charAt(0).toUpperCase() + monthName.slice(1),
            income: income._sum.valor || 0,
            expense: expense._sum.valor || 0,
        });
    }

    return data;
}

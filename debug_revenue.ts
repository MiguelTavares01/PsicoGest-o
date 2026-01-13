
import { db } from "@/lib/db";
import { startOfMonth, endOfMonth } from "date-fns";

async function checkRevenue() {
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);

    console.log("Checking revenue for range:", start, end);

    const transactions = await db.transaction.findMany({
        where: {
            tipo: "entrada",
            data: {
                gte: start,
                lte: end,
            },
        },
        include: {
            appointment: {
                include: {
                    patient: true
                }
            }
        }
    });

    let total = 0;
    console.log("Found", transactions.length, "transactions:");
    transactions.forEach(t => {
        total += t.valor;
        console.log(`- ${t.data.toISOString()} | R$ ${t.valor} | ${t.descricao} | ApptID: ${t.appointmentId}`);
    });

    console.log("Total Calculated by Script: R$", total);
}

checkRevenue().catch(console.error);

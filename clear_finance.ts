
import { db } from "@/lib/db";

async function clearTransactions() {
    console.log("Clearing all transactions...");
    const deleted = await db.transaction.deleteMany({});
    console.log(`Deleted ${deleted.count} transactions.`);

    // Optional: Reset appointments to 'realizado' but not paid? Or just let them be.
    // If we delete transactions, the checks for payments will return false, so they will show as "Mark as Paid" again.
    // This is a safe reset state.
}

clearTransactions().catch(console.error);

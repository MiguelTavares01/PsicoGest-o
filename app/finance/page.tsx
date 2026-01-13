import { getFinancialData } from "@/app/actions/finance";
import { FinanceView } from "@/components/finance/FinanceView";

export const dynamic = "force-dynamic";

export default async function FinancePage({
    searchParams,
}: {
    searchParams: Promise<{ month?: string; type?: string }>;
}) {
    const { month: monthQuery, type: typeQuery } = await searchParams;
    const month = monthQuery || new Date().getMonth().toString();
    const type = typeQuery || "all";

    const { appointments, transactions } = await getFinancialData(month);

    return (
        <div className="space-y-6 p-8 pt-6">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Financeiro</h1>



            <FinanceView
                initialTransactions={transactions}
                initialAppointments={appointments}
                currentMonth={parseInt(month)}
            />
        </div>
    );
}

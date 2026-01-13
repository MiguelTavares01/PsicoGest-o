import { db } from "@/lib/db";
import { ConsultationsTable } from "@/components/consultations/ConsultationsTable";

export const dynamic = "force-dynamic";

export default async function ConsultationsPage() {
    const appointments = await db.appointment.findMany({
        include: {
            patient: true,
        },
        orderBy: {
            data_hora: "asc",
        },
    });

    return (
        <div className="space-y-6  p-8 pt-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Consultas</h1>
            </div>

            <ConsultationsTable appointments={appointments} />
        </div>
    );
}

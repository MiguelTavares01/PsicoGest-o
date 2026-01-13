import { getAppointments } from "@/app/actions/appointment";
import { getPatients } from "@/app/actions/patient";
import { AgendaView } from "@/components/agenda/AgendaView";

export const dynamic = "force-dynamic";

export default async function AgendaPage() {
    const appointments = await getAppointments(); // Fetch all for now, optimized later for month/range
    const patients = await getPatients();

    return (
        <div className="space-y-6 p-8 pt-6">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Agenda</h1>
            <AgendaView initialAppointments={appointments} patients={patients} />
        </div>
    );
}


import { db } from "@/lib/db";
import { createAppointment, updateAppointment } from "@/app/actions/appointment";
import { markAsPaid } from "@/app/actions/finance";

async function main() {
    console.log("Starting reproduction script...");

    // 1. Create Appointment
    const appt = await createAppointment({
        patientId: "58ea4b35-218b-49d4-99a5-fd477d55a1de", // Felipe
        data_hora: new Date(),
        valor_sessao: 100,
        status: "agendado"
    });
    console.log("Created Appointment:", appt.id, "Value:", appt.valor_sessao);

    // 2. Mark as Paid
    const transaction = await markAsPaid(appt.id);
    console.log("Created Transaction:", transaction.id, "Value:", transaction.valor);

    // 3. Update Appointment Value
    console.log("Updating Appointment Value to 200...");
    await updateAppointment(appt.id, { valor_sessao: 200 });

    // 4. Verify Values
    const updatedAppt = await db.appointment.findUnique({ where: { id: appt.id } });
    const updatedTrans = await db.transaction.findUnique({ where: { id: transaction.id } });

    console.log("Updated Appointment Value:", updatedAppt?.valor_sessao);
    console.log("Updated Transaction Value:", updatedTrans?.valor);

    if (updatedAppt?.valor_sessao === updatedTrans?.valor) {
        console.log("SUCCESS: Values are synced.");
    } else {
        console.log("FAILURE: Values are NOT synced.");
    }
}

main().catch(console.error);

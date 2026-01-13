import { getPatientById } from "@/app/actions/patient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Phone, Mail, FileText, Calendar } from "lucide-react";
import { EditPatientDialog } from "@/components/patients/EditPatientDialog";
import { DeletePatientDialog } from "@/components/patients/DeletePatientDialog";
import { PaymentButton } from "@/components/finance/PaymentButton";

export const dynamic = "force-dynamic";

export default async function PatientProfilePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const patient = await getPatientById(id);

    if (!patient) {
        return <div>Paciente não encontrado.</div>;
    }

    // Calculate Monthly Debt (Realized but Unpaid appointments in CURRENT PERCENT month)
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const monthlyDebt = patient.appointments
        .filter(app =>
            app.status === 'realizado' &&
            (!app.transactions || app.transactions.length === 0) &&
            new Date(app.data_hora) >= start &&
            new Date(app.data_hora) <= end
        )
        .reduce((acc, curr) => acc + curr.valor_sessao, 0);

    return (
        <div className="space-y-6 p-8 pt-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xl font-bold">
                        {patient.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground">{patient.name}</h1>
                        <span className="text-muted-foreground">{patient.status}</span>
                    </div>
                </div>

                <div className="flex flex-col items-end gap-4">
                    <div className="flex gap-2">
                        <EditPatientDialog patient={patient} />
                        <DeletePatientDialog patientId={patient.id} patientName={patient.name} />
                    </div>

                    {monthlyDebt > 0 && (
                        <div className="bg-orange-50 border border-orange-200 text-orange-800 px-4 py-2 rounded-lg flex flex-col items-end shadow-sm">
                            <span className="text-sm font-medium">Devendo neste mês</span>
                            <span className="text-2xl font-bold">R$ {monthlyDebt.toFixed(2)}</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Info Card */}
                <Card className="md:col-span-1">
                    <CardHeader>
                        <CardTitle>Informações</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3">
                            <Mail className="w-4 h-4 text-muted-foreground" />
                            <span>{patient.email || "-"}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <span>{patient.telefone || "-"}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-muted-foreground" />
                            <p className="text-sm leading-relaxed">{patient.anotacoes_historico || "Sem histórico inicial."}</p>
                        </div>
                    </CardContent>
                </Card>

                {/* History / Appointments */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Histórico de Sessões</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {patient.appointments.length === 0 ? (
                                <p className="text-muted-foreground">Nenhuma sessão registrada.</p>
                            ) : (
                                patient.appointments.map(app => (
                                    <div key={app.id} className="border-b last:border-0 pb-4 last:pb-0">
                                        <div className="flex justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-primary" />
                                                <span className="font-semibold">{format(new Date(app.data_hora), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs px-2 py-1 rounded bg-muted">{app.status}</span>
                                                {app.status === 'realizado' && (
                                                    <PaymentButton
                                                        appointmentId={app.id}
                                                        isPaid={app.transactions && app.transactions.length > 0}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                        {app.notas_sessao && (
                                            <div className="bg-muted/30 p-3 rounded-md text-sm whitespace-pre-wrap">
                                                {app.notas_sessao}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

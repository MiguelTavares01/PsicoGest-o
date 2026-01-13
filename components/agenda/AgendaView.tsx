"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Appointment, Patient } from "@prisma/client";
import { NewAppointmentDialog } from "./NewAppointmentDialog";
import { format, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge"; // Need to check if badge exists or use simple div

interface AgendaViewProps {
    initialAppointments: (Appointment & { patient: Patient })[];
    patients: Patient[];
}

export function AgendaView({ initialAppointments, patients }: AgendaViewProps) {
    const [date, setDate] = useState<Date | undefined>(new Date());

    const dailyAppointments = initialAppointments.filter(app =>
        date && isSameDay(new Date(app.data_hora), date)
    );

    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-12 lg:col-span-4 space-y-4">
                <Card>
                    <CardContent className="p-4 flex justify-center">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            className="rounded-md border-0 w-full flex justify-center [&_.rdp-month]:w-full [&_.rdp-table]:w-full [&_.rdp-cell]:h-14 [&_.rdp-day]:h-14 [&_.rdp-day]:w-full [&_.rdp-day]:text-lg [&_.rdp-caption_label]:text-xl"
                            locale={ptBR}
                        />
                    </CardContent>
                </Card>
                <div className="w-full">
                    <NewAppointmentDialog patients={patients} selectedDate={date} />
                </div>
            </div>

            <div className="md:col-span-12 lg:col-span-8">
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle>
                            {date ? format(date, "EEEE, d 'de' MMMM", { locale: ptBR }) : "Selecione uma data"}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {dailyAppointments.length === 0 ? (
                                <p className="text-muted-foreground text-center py-10">
                                    Nenhum agendamento para este dia.
                                </p>
                            ) : (
                                dailyAppointments.map(app => (
                                    <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-primary/10 text-primary font-bold px-3 py-1 rounded text-sm">
                                                {format(new Date(app.data_hora), "HH:mm")}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">{app.patient.name}</h4>
                                                <p className="text-sm text-muted-foreground">{app.status}</p>
                                            </div>
                                        </div>
                                        <div className="font-medium">
                                            R$ {app.valor_sessao.toFixed(2)}
                                        </div>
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

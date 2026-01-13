"use client";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { EditAppointmentSheet } from "@/components/consultations/EditAppointmentSheet";
import { useState } from "react";
import { Pencil } from "lucide-react";

export function ConsultationsTable({ appointments }: { appointments: any[] }) {
    const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "agendado":
                return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Agendado</Badge>;
            case "realizado":
                return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Realizado</Badge>;
            case "cancelado":
                return <Badge variant="destructive">Cancelado</Badge>;
            case "faltou":
                return <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-100">Faltou</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <>
            <div className="rounded-md border bg-card text-card-foreground shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Data & Hora</TableHead>
                            <TableHead>Paciente</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Notas</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {appointments.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    Nenhuma consulta encontrada.
                                </TableCell>
                            </TableRow>
                        ) : (
                            appointments.map((app) => (
                                <TableRow key={app.id} className="group">
                                    <TableCell className="font-medium">
                                        {format(new Date(app.data_hora), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                                    </TableCell>
                                    <TableCell>{app.patient.name}</TableCell>
                                    <TableCell>{getStatusBadge(app.status)}</TableCell>
                                    <TableCell>R$ {app.valor_sessao?.toFixed(2)}</TableCell>
                                    <TableCell className="max-w-[200px] truncate text-muted-foreground">
                                        {app.notas_sessao || "-"}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setSelectedAppointment(app)}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Pencil className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {selectedAppointment && (
                <EditAppointmentSheet
                    appointment={selectedAppointment}
                    isOpen={true}
                    onClose={() => setSelectedAppointment(null)}
                />
            )}
        </>
    );
}

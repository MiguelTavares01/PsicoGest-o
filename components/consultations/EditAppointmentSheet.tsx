"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { updateAppointment } from "@/app/actions/appointment";
import { format } from "date-fns";

interface EditAppointmentSheetProps {
    appointment: any; // Using any for simplicity with Prisma include types vs component props
    isOpen: boolean;
    onClose: () => void;
}

export function EditAppointmentSheet({
    appointment,
    isOpen,
    onClose,
}: EditAppointmentSheetProps) {
    const [loading, setLoading] = useState(false);
    // Initial state from appointment
    const [date, setDate] = useState(
        appointment ? format(new Date(appointment.data_hora), "yyyy-MM-dd'T'HH:mm") : ""
    );
    const [status, setStatus] = useState(appointment?.status || "agendado");
    const [notes, setNotes] = useState(appointment?.notas_sessao || "");
    const [value, setValue] = useState(appointment?.valor_sessao?.toString() || "");

    async function handleSave() {
        setLoading(true);
        try {
            const payload: any = {
                status,
                notas_sessao: notes,
                valor_sessao: parseFloat(value),
            };

            if (date) {
                const dateObj = new Date(date);
                if (!isNaN(dateObj.getTime())) {
                    payload.data_hora = dateObj;
                }
            }

            await updateAppointment(appointment.id, payload);
            onClose();
        } catch (error) {
            console.error(error);
            alert("Erro ao atualizar consulta.");
        } finally {
            setLoading(false);
        }
    }

    if (!appointment) return null;

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Editar Consulta</SheetTitle>
                    <SheetDescription>
                        Alterar detalhes da consulta de {appointment.patient.name}.
                    </SheetDescription>
                </SheetHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="date" className="text-right">
                            Data/Hora
                        </Label>
                        <Input
                            id="date"
                            type="datetime-local"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="col-span-3"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="status" className="text-right">
                            Status
                        </Label>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Selecione o status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="agendado">Agendado</SelectItem>
                                <SelectItem value="realizado">Realizado</SelectItem>
                                <SelectItem value="faltou">Faltou</SelectItem>
                                <SelectItem value="remarcada">Remarcada</SelectItem>
                                <SelectItem value="cancelado">Cancelado</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="value" className="text-right">
                            Valor (R$)
                        </Label>
                        <Input
                            id="value"
                            type="number"
                            step="0.01"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className="col-span-3"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="notes" className="text-right">
                            Notas
                        </Label>
                        <Textarea
                            id="notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="col-span-3"
                            rows={4}
                        />
                    </div>
                </div>
                <SheetFooter>
                    <Button onClick={handleSave} disabled={loading}>
                        {loading ? "Salvando..." : "Salvar Alterações"}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}

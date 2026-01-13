"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createAppointment } from "@/app/actions/appointment";
import { Patient } from "@prisma/client";
import { Plus } from "lucide-react";
import { format } from "date-fns";

interface NewAppointmentDialogProps {
    patients: Patient[];
    selectedDate?: Date;
}

export function NewAppointmentDialog({ patients, selectedDate }: NewAppointmentDialogProps) {
    const [open, setOpen] = useState(false);
    const [patientId, setPatientId] = useState("");
    const [time, setTime] = useState("09:00");
    const [value, setValue] = useState("150");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedDate || !patientId) return;

        // Combine date and time
        const [hours, minutes] = time.split(":").map(Number);
        const appointmentDate = new Date(selectedDate);
        appointmentDate.setHours(hours, minutes, 0, 0);

        try {
            await createAppointment({
                patientId,
                data_hora: appointmentDate,
                valor_sessao: parseFloat(value),
            });
            setOpen(false);
        } catch (err) {
            alert("Erro ao agendar: " + err);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-2" /> Novo Agendamento
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Novo Agendamento - {selectedDate ? format(selectedDate, "dd/MM/yyyy") : ""}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Paciente</Label>
                        <Select onValueChange={setPatientId} required>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione um paciente" />
                            </SelectTrigger>
                            <SelectContent>
                                {patients.map((p) => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Horário</Label>
                        <Input
                            type="time"
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Valor da Sessão (R$)</Label>
                        <Input
                            type="number"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            required
                        />
                    </div>

                    <Button type="submit" className="w-full">Agendar</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

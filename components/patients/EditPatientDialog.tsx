"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea"; // Assuming we want to edit notes/history too
import { updatePatient } from "@/app/actions/patient";
import { Edit } from "lucide-react";

interface EditPatientDialogProps {
    patient: any; // Using any for simplicity
}

export function EditPatientDialog({ patient }: EditPatientDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const phone = formData.get("phone") as string;
        const history = formData.get("history") as string;

        if (!name) {
            setLoading(false);
            return;
        }

        try {
            await updatePatient(patient.id, {
                name,
                email,
                telefone: phone,
                anotacoes_historico: history
            });
            setOpen(false);
        } catch (error) {
            console.error(error);
            alert("Erro ao atualizar paciente.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-2" /> Editar
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Editar Paciente</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Nome Completo</Label>
                        <Input name="name" required defaultValue={patient.name} />
                    </div>
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input name="email" type="email" defaultValue={patient.email || ""} />
                    </div>
                    <div className="space-y-2">
                        <Label>Telefone</Label>
                        <Input name="phone" defaultValue={patient.telefone || ""} />
                    </div>
                    <div className="space-y-2">
                        <Label>Histórico / Anotações Iniciais</Label>
                        <Textarea name="history" defaultValue={patient.anotacoes_historico || ""} />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Salvando..." : "Salvar Alterações"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

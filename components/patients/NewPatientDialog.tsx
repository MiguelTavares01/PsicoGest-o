"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPatient } from "@/app/actions/patient";
import { Plus } from "lucide-react";

export function NewPatientDialog() {
    const [open, setOpen] = useState(false);

    async function handleSubmit(formData: FormData) {
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const phone = formData.get("phone") as string;

        if (!name) return;

        await createPatient({
            name,
            email,
            telefone: phone
        });
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-2" /> Novo Paciente</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Novo Paciente</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Nome Completo</Label>
                        <Input name="name" required placeholder="Ex: Maria Silva" />
                    </div>
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input name="email" type="email" placeholder="email@exemplo.com" />
                    </div>
                    <div className="space-y-2">
                        <Label>Telefone</Label>
                        <Input name="phone" placeholder="(11) 99999-9999" />
                    </div>
                    <Button type="submit" className="w-full">Cadastrar</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

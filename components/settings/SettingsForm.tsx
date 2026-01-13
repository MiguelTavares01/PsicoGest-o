"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { updatePsychologistProfile } from "@/app/actions/settings";
import { Psychologist } from "@prisma/client";
// import { toast } from "sonner";
// I'll stick to simple alert for now if no toast installed, or just simple state feedback.

export function SettingsForm({ initialData }: { initialData: Psychologist | null }) {
    const [name, setName] = useState(initialData?.name || "");
    const [email, setEmail] = useState(initialData?.email || "");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        try {
            await updatePsychologistProfile({ name, email });
            alert("Configurações salvas com sucesso!"); // Simple feedback
        } catch (error) {
            alert("Erro ao salvar.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Perfil Profissional</CardTitle>
                <CardDescription>
                    Atualize suas informações de identificação.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome Completo</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex: Dra. Ana Costa"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Profissional</Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="contato@psicogestao.com.br"
                        />
                    </div>
                    <Button type="submit" disabled={loading}>
                        {loading ? "Salvando..." : "Salvar Alterações"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

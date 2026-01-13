"use client";

import { useState } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deletePatient } from "@/app/actions/patient";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface DeletePatientDialogProps {
    patientId: string;
    patientName: string;
}

export function DeletePatientDialog({ patientId, patientName }: DeletePatientDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleDelete() {
        setLoading(true);
        try {
            await deletePatient(patientId);
            // Redirect happens via server action revalidate but usually we might need client redirect 
            // if we are on the page of the deleted item.
            // Since we are likely on /patients/[id], we should redirect to /patients.
            router.push("/patients");
        } catch (error) {
            console.error(error);
            alert("Erro ao excluir paciente.");
            setLoading(false);
        }
    }

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" /> Excluir
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Excluir Paciente?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tem certeza que deseja excluir o paciente <b>{patientName}</b>?
                        <br />
                        Isso excluirá também todo o histórico de consultas. Essa ação não pode ser desfeita.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={(e) => {
                            e.preventDefault();
                            handleDelete();
                        }}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        disabled={loading}
                    >
                        {loading ? "Excluindo..." : "Sim, Excluir"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

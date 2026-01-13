import { getPatients } from "@/app/actions/patient";
import { NewPatientDialog } from "@/components/patients/NewPatientDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const dynamic = "force-dynamic";

export default async function PatientsPage() {
    const patients = await getPatients();

    return (
        <div className="space-y-6 p-8 pt-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Pacientes</h1>
                <NewPatientDialog />
            </div>

            {/* Search Bar - Visual only for now, assume client side filtering later or server params */}
            <div className="flex gap-2 relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar pacientes..." className="pl-8 max-w-sm" />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {patients.map((patient) => (
                    <Link key={patient.id} href={`/patients/${patient.id}`}>
                        <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                            <CardHeader className="flex flex-row items-center gap-4">
                                <Avatar>
                                    <AvatarFallback>{patient.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle className="text-base">{patient.name}</CardTitle>
                                    <p className="text-sm text-muted-foreground">{patient.status}</p>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-sm text-muted-foreground space-y-1">
                                    <p>{patient.email || "Sem email"}</p>
                                    <p>{patient.telefone || "Sem telefone"}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}

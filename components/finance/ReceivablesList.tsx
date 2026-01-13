"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { markAsPaid } from "@/app/actions/finance";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CheckCircle, DollarSign } from "lucide-react";
import { useState } from "react";

export function ReceivablesList({ pendingPayments }: { pendingPayments: any[] }) {
    const [loadingId, setLoadingId] = useState<string | null>(null);

    async function handlePay(id: string) {
        setLoadingId(id);
        try {
            await markAsPaid(id);
        } catch (error) {
            console.error(error);
            alert("Erro ao marcar como pago.");
        } finally {
            setLoadingId(null);
        }
    }

    if (pendingPayments.length === 0) return null;

    const totalReceivable = pendingPayments.reduce((acc, curr) => acc + curr.valor_sessao, 0);

    return (
        <Card className="mb-6 border-orange-200 bg-orange-50/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-semibold text-orange-800 flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Valores a Receber
                </CardTitle>
                <div className="text-lg font-bold text-orange-800">
                    Total: R$ {totalReceivable.toFixed(2)}
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Data</TableHead>
                            <TableHead>Paciente</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead className="text-right">Ação</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {pendingPayments.map((payment) => (
                            <TableRow key={payment.id}>
                                <TableCell>
                                    {format(new Date(payment.data_hora), "dd/MM/yyyy", { locale: ptBR })}
                                </TableCell>
                                <TableCell className="font-medium">{payment.patient.name}</TableCell>
                                <TableCell>R$ {payment.valor_sessao.toFixed(2)}</TableCell>
                                <TableCell className="text-right">
                                    <Button
                                        size="sm"
                                        className="h-8 bg-green-600 hover:bg-green-700 text-white gap-1"
                                        onClick={() => handlePay(payment.id)}
                                        disabled={loadingId === payment.id}
                                    >
                                        <CheckCircle className="w-3 h-3" />
                                        {loadingId === payment.id ? "..." : "Marcar Pago"}
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

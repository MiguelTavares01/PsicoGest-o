"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Transaction } from "@prisma/client";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { PaymentButton } from "@/components/finance/PaymentButton";
import { useState } from "react";

interface TransactionWithDetails extends Transaction {
    appointment?: {
        patient: {
            name: string
        }
    } | null;
}

interface FinanceViewProps {
    initialTransactions: any[];
    initialAppointments: any[];
    currentMonth: number;
}

const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export function FinanceView({ initialTransactions, initialAppointments, currentMonth }: FinanceViewProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const currentType = searchParams.get("type") || "all";

    const handleMonthChange = (value: string) => {
        const params = new URLSearchParams(searchParams);
        params.set("month", value);
        router.push(`?${params.toString()}`);
    };

    const handleTypeChange = (value: string) => {
        const params = new URLSearchParams(searchParams);
        params.set("type", value);
        router.push(`?${params.toString()}`);
    };
    const [loading, setLoading] = useState<string | null>(null);

    // Merge and Sort Data
    const items = [
        ...initialAppointments.map(app => {
            const isPaid = app.transactions && app.transactions.length > 0;
            let status = "Agendado";
            if (app.status === 'realizado') status = isPaid ? "Pago" : "Pendente";
            if (app.status === 'cancelado') status = "Cancelado";

            return {
                id: app.id,
                date: new Date(app.data_hora),
                description: `Consulta - ${app.patient.name}`,
                category: "Consulta",
                type: "entrada",
                value: app.valor_sessao,
                status,
                isAppointment: true
            };
        }),
        ...initialTransactions.map(t => ({
            id: t.id,
            date: new Date(t.data),
            description: t.descricao,
            category: t.categoria,
            type: t.tipo,
            value: t.valor,
            status: t.tipo === 'entrada' ? 'Recebido' : 'Pago',
            isAppointment: false
        }))
    ].sort((a, b) => b.date.getTime() - a.date.getTime());

    // Filter by type if needed
    const filteredItems = currentType === 'all'
        ? items
        : items.filter(i => i.type === currentType);

    const total = filteredItems.reduce((acc, curr) => {
        if (curr.status === 'Cancelado') return acc;
        return curr.type === 'entrada' ? acc + curr.value : acc - curr.value;
    }, 0);

    return (
        <div className="space-y-6">
            <div className="flex gap-4">
                <Select value={currentMonth.toString()} onValueChange={handleMonthChange}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Mês" />
                    </SelectTrigger>
                    <SelectContent>
                        {months.map((m, i) => (
                            <SelectItem key={i} value={i.toString()}>{m}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={currentType} onValueChange={handleTypeChange}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="entrada">Entradas</SelectItem>
                        <SelectItem value="saida">Saídas</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex justify-between">
                        <span>Movimentações (Previsão + Realizado)</span>
                        <span className={cn(total >= 0 ? "text-green-600" : "text-red-600")}>
                            Total: R$ {total.toFixed(2)}
                        </span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Data</TableHead>
                                <TableHead>Descrição</TableHead>
                                <TableHead>Categoria</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Ações</TableHead>
                                <TableHead className="text-right">Valor</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredItems.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">Nenhuma movimentação encontrada.</TableCell>
                                </TableRow>
                            ) : (
                                filteredItems.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>{format(item.date, "dd/MM/yyyy HH:mm", { locale: ptBR })}</TableCell>
                                        <TableCell>{item.description}</TableCell>
                                        <TableCell className="capitalize">{item.category}</TableCell>
                                        <TableCell>
                                            <span className={cn(
                                                "px-2 py-1 rounded text-xs font-semibold",
                                                item.status === 'Pago' || item.status === 'Recebido' ? "bg-green-100 text-green-800" :
                                                    item.status === 'Pendente' ? "bg-orange-100 text-orange-800" :
                                                        item.status === 'Agendado' ? "bg-blue-100 text-blue-800" :
                                                            "bg-gray-100 text-gray-800"
                                            )}>
                                                {item.status}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            {item.isAppointment && item.status !== 'Cancelado' && (
                                                <PaymentButton
                                                    appointmentId={item.id}
                                                    isPaid={item.status === 'Pago' || item.status === 'Recebido'}
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell className={cn(
                                            "text-right font-medium",
                                            (item.status === "Pendente" || item.status === "Agendado")
                                                ? "text-gray-400" // Gray for unpaid
                                                : item.type === "entrada" ? "text-green-600" : "text-red-600"
                                        )}>
                                            {item.type === "entrada" ? "+" : "-"} R$ {item.value.toFixed(2)}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

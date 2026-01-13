"use client";

import { Button } from "@/components/ui/button";
import { markAsPaid, unmarkAsPaid } from "@/app/actions/finance";
import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface PaymentButtonProps {
    appointmentId: string;
    isPaid?: boolean;
    className?: string;
}

export function PaymentButton({ appointmentId, isPaid = false, className }: PaymentButtonProps) {
    const [loading, setLoading] = useState(false);
    const [paid, setPaid] = useState(isPaid);

    const handlePayment = async () => {
        try {
            setLoading(true);
            await markAsPaid(appointmentId);
            setPaid(true);
        } catch (error) {
            console.error("Erro ao marcar como pago:", error);
            alert("Erro ao processar pagamento.");
        } finally {
            setLoading(false);
        }
    };

    const handleUnpay = async () => {
        if (!confirm("Tem certeza que deseja marcar como NÃO pago? Isso removerá o lançamento financeiro.")) return;

        try {
            setLoading(true);
            await unmarkAsPaid(appointmentId);
            setPaid(false);
        } catch (error) {
            console.error("Erro ao desfazer pagamento:", error);
            alert("Erro ao desfazer pagamento.");
        } finally {
            setLoading(false);
        }
    };

    if (paid) {
        return (
            <div className="flex items-center gap-2">
                <div className="flex items-center text-green-600 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4 mr-1" />
                    Pago
                </div>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span tabIndex={0}>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-muted-foreground hover:text-red-500"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleUnpay();
                                    }}
                                    disabled={loading}
                                >
                                    <RotateCcw className="w-3 h-3" />
                                </Button>
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Desfazer pagamento</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        );
    }

    return (
        <Button
            variant="outline"
            size="sm"
            className={`h-7 px-3 text-xs bg-green-50 text-green-700 border-green-200 hover:bg-green-100 ${className}`}
            onClick={handlePayment}
            disabled={loading}
        >
            {loading ? "..." : "Marcar Pago"}
        </Button>
    );
}

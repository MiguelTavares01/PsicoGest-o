"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Calendar,
    Users,
    Wallet,
    Settings,
    BrainCircuit,
    FileText,
} from "lucide-react";
import { Psychologist } from "@prisma/client";

const menuItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/agenda", label: "Agenda", icon: Calendar },
    { href: "/consultations", label: "Consultas", icon: FileText },
    { href: "/patients", label: "Pacientes", icon: Users },
    { href: "/finance", label: "Financeiro", icon: Wallet },
    { href: "/settings", label: "Configurações", icon: Settings },
];

export function Sidebar({ profile }: { profile: Psychologist | null }) {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 h-full w-64 bg-sidebar border-r border-sidebar-border shadow-sm hidden md:flex flex-col">
            <div className="px-6 pt-10 pb-6 flex items-center gap-3">
                <div className="bg-primary/10 p-2 rounded-lg">
                    <BrainCircuit className="w-6 h-6 text-primary" />
                </div>
                <span className="text-xl font-bold tracking-tight text-sidebar-foreground">
                    PsicoGestão
                </span>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                                    : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                            )}
                        >
                            <item.icon
                                className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground")}
                            />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-8 border-t border-sidebar-border">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {profile?.name ? profile.name.charAt(0).toUpperCase() : "DR"}
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-sidebar-foreground">
                            {profile?.name || "Dr(a). Psicólogo(a)"}
                        </span>
                        <span className="text-xs text-muted-foreground w-32 truncate" title={profile?.email || ""}>
                            {profile?.email || "Configurar Perfil"}
                        </span>
                    </div>
                </div>
            </div>
        </aside>
    );
}

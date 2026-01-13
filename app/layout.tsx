import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import Template from "./template";
import { getPsychologistProfile } from "@/app/actions/settings";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PsicoGestão",
  description: "Sistema de Gestão para Psicólogos",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getPsychologistProfile();

  return (
    <html lang="pt-BR">
      <body
        className={`${inter.className} antialiased bg-background text-foreground`}
      >
        <Sidebar profile={profile} />
        <main className="flex-1 md:ml-64 min-h-screen relative overflow-y-auto">
          <Template>{children}</Template>
        </main>
      </body>
    </html>
  );
}

import { getPsychologistProfile } from "@/app/actions/settings";
import { SettingsForm } from "@/components/settings/SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
    const profile = await getPsychologistProfile();

    return (
        <div className="space-y-6 p-8 pt-6">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Configurações</h1>
            <div className="grid gap-6 md:grid-cols-2">
                <SettingsForm initialData={profile} />
                {/* Placeholder for future settings like Appearance or Billing */}
            </div>
        </div>
    );
}

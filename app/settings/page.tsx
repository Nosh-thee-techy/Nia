import { SettingsClient } from "@/components/settings/settings-client";
import { getSettings } from "@/app/actions/settings";
import { loadOnboardedContext } from "@/lib/page-data";

export default async function SettingsPage() {
  const context = await loadOnboardedContext();
  if (!context.live) {
    return (
      <SettingsClient
        live={false}
        settings={{
          name: "Amina",
          email: "amina@example.com",
          tone: "BESTIE",
          wordOfYear: "Becoming",
          reminderEnabled: true,
          reminderHour: 7,
          keepAudio: false,
          links: [],
        }}
      />
    );
  }
  const result = await getSettings();
  if (!result.ok) return <p className="text-coral">{result.error}</p>;
  return <SettingsClient live settings={result.data} />;
}

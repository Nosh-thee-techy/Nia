import { JournalClient } from "@/components/journal/journal-client";
import { listEntries } from "@/app/actions/journal";
import { loadOnboardedContext } from "@/lib/page-data";

export default async function JournalPage() {
  const context = await loadOnboardedContext();
  if (!context.live) {
    return <JournalClient live={false} entries={[]} keepAudio={false} />;
  }
  const result = await listEntries();
  return (
    <JournalClient
      live
      keepAudio={context.user.keepAudio}
      entries={
        result.ok
          ? result.data.map((entry) => ({
              id: entry.id,
              date: entry.date.toISOString().slice(0, 10),
              moodTags: entry.moodTags,
              summary: entry.summary ?? "",
            }))
          : []
      }
    />
  );
}

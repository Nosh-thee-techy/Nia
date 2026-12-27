import { sendNotification as sendPush, setVapidDetails, type PushSubscription } from "web-push";

export type NotificationChannel = "push" | "email";

export type NotificationPayload = {
  userId: string;
  title: string;
  body: string;
  channel: NotificationChannel;
  url?: string;
  subscription?: PushSubscription;
};

export async function sendNotification(payload: NotificationPayload) {
  if (payload.channel === "email") {
    // TODO: connect an email provider. The log row is still written by the caller.
    return { delivered: false, reason: "email provider not configured" };
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey || !payload.subscription) {
    return { delivered: false, reason: "web push not configured" };
  }

  setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:hello@nia.app",
    publicKey,
    privateKey,
  );
  await sendPush(
    payload.subscription,
    JSON.stringify({
      title: payload.title,
      body: payload.body,
      url: payload.url ?? "/today",
    }),
  );
  return { delivered: true };
}

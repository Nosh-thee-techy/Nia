export type NotificationChannel = "push" | "email";

export type NotificationPayload = {
  userId: string;
  title: string;
  body: string;
  channel: NotificationChannel;
};

export async function sendNotification(
  payload: NotificationPayload,
): Promise<void> {
  void payload;
  // TODO: web push / email provider.
  throw new Error("TODO: implement sendNotification");
}

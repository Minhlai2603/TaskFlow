import { Resend } from "resend";

if (!process.env.RESEND_API_KEY) {
  console.warn(
    "⚠️  RESEND_API_KEY is not set. Email sending will be disabled."
  );
}

export const resend = new Resend(process.env.RESEND_API_KEY);

export const FROM_EMAIL =
  process.env.EMAIL_FROM ?? "TaskFlow <noreply@taskflow.app>";

export async function sendInviteEmail({
  to,
  inviterName,
  workspaceName,
  inviteUrl,
}: {
  to: string;
  inviterName: string;
  workspaceName: string;
  inviteUrl: string;
}) {
  return resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: `${inviterName} đã mời bạn vào workspace ${workspaceName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Bạn được mời vào TaskFlow</h2>
        <p><strong>${inviterName}</strong> đã mời bạn tham gia workspace <strong>${workspaceName}</strong> trên TaskFlow.</p>
        <a href="${inviteUrl}" style="
          display: inline-block;
          padding: 12px 24px;
          background: #6366f1;
          color: white;
          border-radius: 8px;
          text-decoration: none;
          margin: 16px 0;
        ">Chấp nhận lời mời</a>
        <p style="color: #666; font-size: 14px;">Link có hiệu lực trong 48 giờ. Nếu bạn không muốn tham gia, hãy bỏ qua email này.</p>
      </div>
    `,
  });
}

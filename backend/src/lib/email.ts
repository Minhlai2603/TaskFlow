import { Resend } from "resend";

if (!process.env.RESEND_API_KEY) {
  console.warn(
    "⚠️  RESEND_API_KEY is not set. Email sending will be disabled."
  );
}

// Initialize Resend lazily or as null if key is missing to prevent crash
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;


export const FROM_EMAIL =
  process.env.EMAIL_FROM ?? "onboarding@resend.dev";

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
  // ── Skip real email only if API key is missing or is dummy value ────────────────
  const isDummyKey = !process.env.RESEND_API_KEY || process.env.RESEND_API_KEY.startsWith("re_your_");

  if (process.env.NODE_ENV !== "production" && isDummyKey) {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📧  [DEV] Email invite (skipped — no valid RESEND_API_KEY)");
    console.log(`   To:        ${to}`);
    console.log(`   From:      ${inviterName}`);
    console.log(`   Workspace: ${workspaceName}`);
    console.log(`   Link:      ${inviteUrl}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    return { id: "dev-mode-skipped", skipped: true };
  }

  // ── Production or Valid Key: send real email via Resend ─────────────────────
  try {
    const { data, error } = await resend.emails.send({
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

    if (error) {
      throw new Error(error.message);
    }

    return { id: data?.id, skipped: false };
  } catch (error: any) {
    console.error("Failed to send email via Resend:", error.message);
    throw new Error(error.message);
  }
}


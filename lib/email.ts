interface Email {
  to: string;
  subject: string;
  text: string;
}

/** Sends an email through Resend (https://resend.com). */
export async function sendEmail({ to, subject, text }: Email) {
  const { RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) {
    throw new Error("Please define RESEND_API_KEY and EMAIL_FROM");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: EMAIL_FROM, to, subject, text }),
  });

  if (!response.ok) {
    throw new Error(
      `Email failed (${response.status}): ${await response.text()}`
    );
  }
}

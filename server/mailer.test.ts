import { describe, expect, it } from "vitest";
import { invitationEmail, isMailerConfigured, sendMail } from "./mailer";

describe("mailer SMTP", () => {
  it("fica inativo sem configuração e não quebra", async () => {
    expect(isMailerConfigured({} as NodeJS.ProcessEnv)).toBe(false);
    const result = await sendMail({ to: "a@b.com", subject: "x", text: "y" }, {} as NodeJS.ProcessEnv);
    expect(result).toEqual({ sent: false, reason: expect.any(String) });
  });

  it("exige host e remetente para considerar configurado", () => {
    expect(isMailerConfigured({ SMTP_HOST: "smtp.exemplo.com" } as NodeJS.ProcessEnv)).toBe(false);
    expect(isMailerConfigured({ SMTP_HOST: "smtp.exemplo.com", SMTP_FROM: "no-reply@exemplo.com" } as NodeJS.ProcessEnv)).toBe(true);
    expect(isMailerConfigured({ SMTP_HOST: "smtp.exemplo.com", SMTP_USER: "u@exemplo.com" } as NodeJS.ProcessEnv)).toBe(true);
  });

  it("monta o corpo do convite com o link e o papel", () => {
    const mail = invitationEmail("https://portal/invite/abc", "editor");
    expect(mail.subject).toContain("Portal Geoespacial");
    expect(mail.text).toContain("https://portal/invite/abc");
    expect(mail.html).toContain("https://portal/invite/abc");
    expect(mail.text).toContain("Editor");
  });
});

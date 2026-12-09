import nodemailer, { type Transporter } from "nodemailer";

/**
 * Envio de e-mail por SMTP, opcional e tolerante. Fica ATIVO apenas quando as
 * variáveis SMTP estão definidas (ex.: SMTP do próprio provedor/Hostinger).
 * Sem configuração, sendMail não quebra: devolve { sent: false } com o motivo,
 * para o chamador continuar o fluxo (e, no caso de convite, ainda devolver o
 * link para envio manual). Nenhuma credencial aparece em logs ou respostas.
 */

export type MailMessage = {
  to: string;
  subject: string;
  html?: string;
  text?: string;
};

export type MailResult = { sent: boolean; reason?: string };

type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  from: string;
};

function readSmtpConfig(env = process.env): SmtpConfig | null {
  const host = env.SMTP_HOST?.trim();
  if (!host) return null;
  const from = env.SMTP_FROM?.trim() || env.SMTP_USER?.trim();
  if (!from) return null;
  const port = Number(env.SMTP_PORT ?? 587);
  if (!Number.isFinite(port) || port <= 0) return null;
  // secure=true para porta 465 (SMTPS); 587/25 usam STARTTLS (secure=false).
  const secure = env.SMTP_SECURE ? /^(1|true|yes)$/i.test(env.SMTP_SECURE) : port === 465;
  return { host, port, secure, user: env.SMTP_USER?.trim(), pass: env.SMTP_PASS, from };
}

export function isMailerConfigured(env = process.env): boolean {
  return readSmtpConfig(env) !== null;
}

let cachedTransporter: Transporter | null = null;
let cachedKey = "";

function getTransporter(config: SmtpConfig): Transporter {
  const key = `${config.host}:${config.port}:${config.secure}:${config.user ?? ""}`;
  if (cachedTransporter && cachedKey === key) return cachedTransporter;
  cachedTransporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.user ? { user: config.user, pass: config.pass } : undefined,
  });
  cachedKey = key;
  return cachedTransporter;
}

export async function sendMail(message: MailMessage, env = process.env): Promise<MailResult> {
  const config = readSmtpConfig(env);
  if (!config) return { sent: false, reason: "SMTP não configurado" };
  try {
    await getTransporter(config).sendMail({
      from: config.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    return { sent: true };
  } catch (error) {
    return { sent: false, reason: error instanceof Error ? error.message : "Falha ao enviar e-mail" };
  }
}

/** Monta o corpo de um convite de acesso ao portal. */
export function invitationEmail(inviteLink: string, role: string): { subject: string; html: string; text: string } {
  const papel = role === "admin" ? "Administrador" : role === "editor" ? "Editor" : "Cliente";
  const subject = "Convite para o Portal Geoespacial — Grupo Arqueo";
  const text = `Você foi convidado para o Portal Geoespacial (perfil ${papel}).\n\nAcesse o link para criar seu acesso (expira em 7 dias):\n${inviteLink}\n\nSe você não esperava este convite, ignore este e-mail.`;
  const html = `<p>Você foi convidado para o <strong>Portal Geoespacial</strong> (perfil <strong>${papel}</strong>).</p>`
    + `<p>Acesse o link abaixo para criar seu acesso (expira em 7 dias):</p>`
    + `<p><a href="${inviteLink}">${inviteLink}</a></p>`
    + `<p style="color:#666;font-size:12px">Se você não esperava este convite, ignore este e-mail.</p>`;
  return { subject, html, text };
}

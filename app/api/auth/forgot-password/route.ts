import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { resend, FROM_EMAIL } from "@/lib/resend"
import crypto from "crypto"

export async function POST(request: NextRequest) {
  const { email } = await request.json()

  if (!email || typeof email !== "string") {
    return NextResponse.json({ error: "Email requerido" }, { status: 400 })
  }

  const customer = await prisma.customer.findUnique({ where: { email } })

  if (!customer) {
    return NextResponse.json({ ok: true })
  }

  await prisma.passwordResetToken.deleteMany({ where: { email } })

  const token = crypto.randomBytes(32).toString("hex")
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000)

  await prisma.passwordResetToken.create({
    data: { email, token, expiresAt },
  })

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"
  const resetUrl = `${siteUrl}/recuperar/reset?token=${token}`

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: "Restablecer contraseña — 70v7",
    html: `
      <div style="font-family: Georgia, serif; max-width: 500px; margin: 0 auto; background: #0A0A0A; color: #F5F0E8; padding: 40px;">
        <h1 style="font-family: serif; color: #C9A84C; font-size: 28px; text-align: center; letter-spacing: 0.2em;">70V7</h1>
        <hr style="border: none; border-top: 1px solid #1E1E1E; margin: 24px 0;" />
        <p style="font-size: 16px; line-height: 1.6;">Has solicitado restablecer tu contraseña. Haz clic en el siguiente enlace:</p>
        <a href="${resetUrl}" style="display: block; background: #C9A84C; color: #0A0A0A; text-align: center; padding: 14px 24px; text-decoration: none; font-weight: bold; letter-spacing: 0.1em; margin: 24px 0;">RESTABLECER CONTRASEÑA</a>
        <p style="font-size: 14px; color: #6B6B6B;">Este enlace expira en 1 hora. Si no solicitaste esto, ignora este email.</p>
      </div>
    `,
  })

  return NextResponse.json({ ok: true })
}

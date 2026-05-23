import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { resend, FROM_EMAIL } from "@/lib/resend"
import { render } from "@react-email/components"
import PasswordReset from "@/emails/PasswordReset"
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

  const html = await render(PasswordReset({ resetUrl }))

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: "Restablecer contraseña — 70v7",
    html,
  })

  return NextResponse.json({ ok: true })
}

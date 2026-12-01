import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components"

interface PasswordResetProps {
  resetUrl: string
}

export default function PasswordReset({ resetUrl }: PasswordResetProps) {
  return (
    <Html>
      <Head />
      <Preview>Restablecer contraseña — 70v7</Preview>
      <Body style={body}>
        <Container style={container}>
          <Img
            src={`${process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"}/images/logo.png`}
            alt="70V7"
            width="120"
            height="56"
            style={logoImg}
          />
          <Hr style={hr} />
          <Text style={paragraph}>
            Has solicitado restablecer tu contraseña. Haz clic en el siguiente enlace:
          </Text>
          <Section style={ctaSection}>
            <Link href={resetUrl} style={cta}>
              RESTABLECER CONTRASEÑA
            </Link>
          </Section>
          <Text style={note}>
            Este enlace expira en 1 hora. Si no solicitaste esto, ignora este email.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const body = {
  backgroundColor: "#F7F4EF",
  fontFamily: "Georgia, serif",
}

const container = {
  maxWidth: "500px",
  margin: "0 auto",
  padding: "40px 20px",
}

const logoImg = {
  display: "block" as const,
  margin: "0 auto 24px",
}

const hr = {
  borderColor: "#D6D1C8",
  margin: "0 0 24px",
}

const paragraph = {
  color: "#2A2A28",
  fontSize: "16px",
  lineHeight: "1.6",
}

const ctaSection = {
  textAlign: "center" as const,
  margin: "24px 0",
}

const cta = {
  display: "inline-block",
  backgroundColor: "#5C6B4F",
  color: "#F7F4EF",
  padding: "14px 24px",
  textDecoration: "none",
  fontWeight: "bold" as const,
  letterSpacing: "0.1em",
  borderRadius: "4px",
}

const note = {
  color: "#7A7A72",
  fontSize: "14px",
}

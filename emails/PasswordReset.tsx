import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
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
          <Heading style={logo}>70V7</Heading>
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
  backgroundColor: "#0A0A0A",
  fontFamily: "Georgia, serif",
}

const container = {
  maxWidth: "500px",
  margin: "0 auto",
  padding: "40px 20px",
}

const logo = {
  color: "#C9A84C",
  fontSize: "28px",
  textAlign: "center" as const,
  letterSpacing: "0.2em",
  margin: "0 0 24px",
}

const hr = {
  borderColor: "#1E1E1E",
  margin: "0 0 24px",
}

const paragraph = {
  color: "#F5F0E8",
  fontSize: "16px",
  lineHeight: "1.6",
}

const ctaSection = {
  textAlign: "center" as const,
  margin: "24px 0",
}

const cta = {
  display: "inline-block",
  backgroundColor: "#C9A84C",
  color: "#0A0A0A",
  padding: "14px 24px",
  textDecoration: "none",
  fontWeight: "bold" as const,
  letterSpacing: "0.1em",
}

const note = {
  color: "#6B6B6B",
  fontSize: "14px",
}

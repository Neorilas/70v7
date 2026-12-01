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

interface OrderShippedProps {
  orderNumber: string
  trackingNumber?: string | null
  trackingUrl?: string | null
}

export default function OrderShipped({
  orderNumber,
  trackingNumber,
  trackingUrl,
}: OrderShippedProps) {
  return (
    <Html>
      <Head />
      <Preview>Tu pedido #{orderNumber} está en camino — 70v7</Preview>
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
          <Heading as="h2" style={title}>
            ¡Tu pedido está en camino!
          </Heading>
          <Text style={paragraph}>
            El pedido <strong>#{orderNumber}</strong> ha sido enviado.
          </Text>

          {trackingNumber && (
            <Section style={trackingSection}>
              <Text style={trackingLabel}>Número de seguimiento:</Text>
              <Text style={trackingValue}>{trackingNumber}</Text>
            </Section>
          )}

          {trackingUrl && (
            <Section style={ctaSection}>
              <Link href={trackingUrl} style={cta}>
                SEGUIR MI PEDIDO
              </Link>
            </Section>
          )}

          <Text style={note}>
            Si tienes alguna duda, responde a este email o escríbenos por
            WhatsApp.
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

const title = {
  color: "#2A2A28",
  fontSize: "22px",
  textAlign: "center" as const,
  margin: "0 0 16px",
}

const paragraph = {
  color: "#2A2A28",
  fontSize: "16px",
  lineHeight: "1.6",
}

const trackingSection = {
  margin: "24px 0",
  padding: "16px",
  backgroundColor: "#EDEAE4",
  borderRadius: "4px",
  textAlign: "center" as const,
}

const trackingLabel = {
  color: "#7A7A72",
  fontSize: "13px",
  margin: "0 0 4px",
}

const trackingValue = {
  color: "#2A2A28",
  fontSize: "18px",
  fontWeight: "bold" as const,
  letterSpacing: "0.05em",
  margin: "0",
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
  marginTop: "24px",
}

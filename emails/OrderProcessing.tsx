import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components"

interface OrderProcessingProps {
  orderNumber: string
}

export default function OrderProcessing({
  orderNumber,
}: OrderProcessingProps) {
  return (
    <Html>
      <Head />
      <Preview>Estamos preparando tu pedido #{orderNumber} — 70v7</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={logo}>70V7</Heading>
          <Hr style={hr} />
          <Heading as="h2" style={title}>
            ¡Estamos preparando tu pedido!
          </Heading>
          <Text style={paragraph}>
            Tu pedido <strong>#{orderNumber}</strong> está siendo preparado con
            cuidado. Te avisaremos en cuanto lo enviemos.
          </Text>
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

const logo = {
  color: "#5C6B4F",
  fontSize: "28px",
  textAlign: "center" as const,
  letterSpacing: "0.2em",
  margin: "0 0 24px",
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

const note = {
  color: "#7A7A72",
  fontSize: "14px",
  marginTop: "24px",
}

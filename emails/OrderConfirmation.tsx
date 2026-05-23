import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Row,
  Column,
  Section,
  Text,
} from "@react-email/components"

interface OrderItem {
  productName: string
  variantLabel?: string
  quantity: number
  unitPrice: number
}

interface OrderConfirmationProps {
  orderNumber: string
  items: OrderItem[]
  subtotal: number
  shippingCost: number
  total: number
  shippingName: string
  shippingCity: string
}

export default function OrderConfirmation({
  orderNumber,
  items,
  subtotal,
  shippingCost,
  total,
  shippingName,
  shippingCity,
}: OrderConfirmationProps) {
  return (
    <Html>
      <Head />
      <Preview>Pedido #{orderNumber} confirmado — 70v7</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={logo}>70V7</Heading>
          <Hr style={hr} />
          <Heading as="h2" style={title}>
            ¡Gracias por tu pedido!
          </Heading>
          <Text style={paragraph}>
            Tu pedido <strong>#{orderNumber}</strong> ha sido confirmado y lo
            estamos preparando.
          </Text>

          <Section style={tableSection}>
            {items.map((item, i) => (
              <Row key={i} style={itemRow}>
                <Column style={itemName}>
                  {item.productName}
                  {item.variantLabel && (
                    <span style={variantText}> — {item.variantLabel}</span>
                  )}
                  {item.quantity > 1 && (
                    <span style={variantText}> x{item.quantity}</span>
                  )}
                </Column>
                <Column style={itemPrice}>
                  {(item.unitPrice * item.quantity).toFixed(2)} €
                </Column>
              </Row>
            ))}
            <Hr style={hrLight} />
            <Row style={totalRow}>
              <Column style={itemName}>Subtotal</Column>
              <Column style={itemPrice}>{subtotal.toFixed(2)} €</Column>
            </Row>
            <Row style={totalRow}>
              <Column style={itemName}>Envío</Column>
              <Column style={itemPrice}>
                {shippingCost === 0 ? "Gratis" : `${shippingCost.toFixed(2)} €`}
              </Column>
            </Row>
            <Hr style={hrLight} />
            <Row style={totalRow}>
              <Column style={totalLabel}>Total</Column>
              <Column style={totalValue}>{total.toFixed(2)} €</Column>
            </Row>
          </Section>

          <Text style={paragraph}>
            Envío a: {shippingName}, {shippingCity}
          </Text>
          <Text style={note}>
            Te avisaremos cuando tu pedido haya sido enviado.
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

const hrLight = {
  borderColor: "#2A2A2A",
  margin: "12px 0",
}

const title = {
  color: "#F5F0E8",
  fontSize: "22px",
  textAlign: "center" as const,
  margin: "0 0 16px",
}

const paragraph = {
  color: "#F5F0E8",
  fontSize: "16px",
  lineHeight: "1.6",
}

const tableSection = {
  margin: "24px 0",
  padding: "16px",
  backgroundColor: "#111111",
  borderRadius: "4px",
}

const itemRow = {
  marginBottom: "8px",
}

const itemName = {
  color: "#F5F0E8",
  fontSize: "14px",
}

const variantText = {
  color: "#9B9B9B",
  fontSize: "13px",
}

const itemPrice = {
  color: "#F5F0E8",
  fontSize: "14px",
  textAlign: "right" as const,
}

const totalRow = {
  marginBottom: "4px",
}

const totalLabel = {
  color: "#C9A84C",
  fontSize: "16px",
  fontWeight: "bold" as const,
}

const totalValue = {
  color: "#C9A84C",
  fontSize: "16px",
  fontWeight: "bold" as const,
  textAlign: "right" as const,
}

const note = {
  color: "#6B6B6B",
  fontSize: "14px",
  marginTop: "24px",
}

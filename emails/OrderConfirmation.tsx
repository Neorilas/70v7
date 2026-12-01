import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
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
          <Img
            src={`${process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"}/images/logo.png`}
            alt="70V7"
            width="120"
            height="56"
            style={logoImg}
          />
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

const hrLight = {
  borderColor: "#E5E0D8",
  margin: "12px 0",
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

const tableSection = {
  margin: "24px 0",
  padding: "16px",
  backgroundColor: "#EDEAE4",
  borderRadius: "4px",
}

const itemRow = {
  marginBottom: "8px",
}

const itemName = {
  color: "#2A2A28",
  fontSize: "14px",
}

const variantText = {
  color: "#7A7A72",
  fontSize: "13px",
}

const itemPrice = {
  color: "#2A2A28",
  fontSize: "14px",
  textAlign: "right" as const,
}

const totalRow = {
  marginBottom: "4px",
}

const totalLabel = {
  color: "#5C6B4F",
  fontSize: "16px",
  fontWeight: "bold" as const,
}

const totalValue = {
  color: "#5C6B4F",
  fontSize: "16px",
  fontWeight: "bold" as const,
  textAlign: "right" as const,
}

const note = {
  color: "#7A7A72",
  fontSize: "14px",
  marginTop: "24px",
}

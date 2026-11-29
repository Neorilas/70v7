import type { Metadata } from "next"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Política de privacidad de 70v7. Tratamiento de datos personales conforme al RGPD.",
  alternates: { canonical: `${BASE}/privacidad` },
  robots: { index: false, follow: true },
}

export default function PrivacidadPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-8">
        Política de privacidad
      </h1>

      <div className="space-y-6 text-sm text-cream/80 leading-relaxed">
        <p>
          En cumplimiento del Reglamento General de Protección de Datos (RGPD)
          (UE) 2016/679 y de la Ley Orgánica 3/2018 (LOPDGDD), te informamos
          sobre el tratamiento de tus datos personales.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Responsable del tratamiento
        </h2>
        <div className="bg-surface border border-border p-6">
          <ul className="space-y-2">
            <li><strong className="text-cream">Responsable:</strong> 70v7</li>
            <li><strong className="text-cream">Email:</strong> info@70v7.es</li>
            <li><strong className="text-cream">Sitio web:</strong> {BASE}</li>
          </ul>
        </div>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Datos que recogemos
        </h2>
        <ul className="space-y-2">
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span><strong className="text-cream">Registro y cuenta:</strong> nombre, email, contraseña (cifrada).</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span><strong className="text-cream">Pedidos:</strong> nombre, dirección de envío, teléfono, email.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span><strong className="text-cream">Pagos:</strong> los datos de pago son procesados directamente por Stripe. No almacenamos datos de tarjeta.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span><strong className="text-cream">Contacto:</strong> nombre, email y mensaje cuando nos escribes.</span>
          </li>
        </ul>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Finalidad del tratamiento
        </h2>
        <ul className="space-y-2">
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Gestión de tu cuenta de usuario.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Procesamiento y envío de pedidos.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Comunicaciones relacionadas con tu pedido (confirmación, envío, etc.).</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Atención al cliente y respuesta a consultas.</span>
          </li>
        </ul>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Base legal
        </h2>
        <p>
          La base legal para el tratamiento de tus datos es la ejecución del
          contrato de compraventa (pedidos), el consentimiento (registro y
          contacto) y el cumplimiento de obligaciones legales (facturación).
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Destinatarios
        </h2>
        <p>
          Tus datos pueden ser comunicados a:
        </p>
        <ul className="space-y-2">
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span><strong className="text-cream">Stripe:</strong> procesamiento de pagos (sede en EE.UU., con garantías adecuadas bajo el Data Privacy Framework).</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span><strong className="text-cream">Empresa de transporte:</strong> para la entrega de tu pedido.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span><strong className="text-cream">Resend:</strong> envío de emails transaccionales.</span>
          </li>
        </ul>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Conservación
        </h2>
        <p>
          Los datos se conservarán mientras mantengas tu cuenta activa y,
          posteriormente, durante el plazo necesario para cumplir obligaciones
          legales (facturación, garantías, etc.).
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Tus derechos
        </h2>
        <p>Puedes ejercer tus derechos de:</p>
        <ul className="space-y-2">
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Acceso, rectificación, supresión y portabilidad de tus datos.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Limitación y oposición al tratamiento.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Retirada del consentimiento en cualquier momento.</span>
          </li>
        </ul>
        <p>
          Para ejercerlos, escríbenos a{" "}
          <a href="mailto:info@70v7.es" className="text-gold hover:underline">info@70v7.es</a>.
          También tienes derecho a presentar una reclamación ante la Agencia
          Española de Protección de Datos (AEPD) en{" "}
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">www.aepd.es</a>.
        </p>

        <p className="text-xs text-muted pt-4">
          Última actualización: noviembre 2026
        </p>
      </div>
    </div>
  )
}

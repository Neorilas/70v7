import { vi } from "vitest"

vi.mock("@/lib/db", () => ({
  prisma: {
    product: { findMany: vi.fn(), findUnique: vi.fn(), count: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    collection: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    productVariant: { findMany: vi.fn(), count: vi.fn(), update: vi.fn(), deleteMany: vi.fn(), create: vi.fn() },
    productImage: { deleteMany: vi.fn(), update: vi.fn(), create: vi.fn() },
    customer: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
    customerAddress: { deleteMany: vi.fn(), update: vi.fn(), create: vi.fn() },
    order: { findMany: vi.fn(), findUnique: vi.fn(), findFirst: vi.fn(), count: vi.fn(), create: vi.fn(), update: vi.fn() },
    hero: { findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    storeSetting: { findMany: vi.fn(), upsert: vi.fn() },
    passwordResetToken: { findUnique: vi.fn(), create: vi.fn(), delete: vi.fn(), deleteMany: vi.fn() },
    blogPost: { findMany: vi.fn(), findUnique: vi.fn(), count: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    $transaction: vi.fn((arg) => {
      if (typeof arg === "function") return arg({
        product: { update: vi.fn() },
        productVariant: { update: vi.fn(), deleteMany: vi.fn(), create: vi.fn() },
        productImage: { update: vi.fn(), deleteMany: vi.fn(), create: vi.fn() },
        customer: { update: vi.fn() },
        customerAddress: { update: vi.fn(), deleteMany: vi.fn(), create: vi.fn() },
        order: { update: vi.fn() },
      })
      return Promise.resolve(arg.map(() => ({})))
    }),
  },
}))

vi.mock("@/lib/auth", () => ({
  auth: vi.fn().mockResolvedValue(null),
  handlers: { GET: vi.fn(), POST: vi.fn() },
  signIn: vi.fn(),
  signOut: vi.fn(),
}))

vi.mock("@/lib/stripe", () => ({
  stripe: {
    paymentIntents: { create: vi.fn() },
    webhooks: { constructEvent: vi.fn() },
  },
}))

vi.mock("@/lib/resend", () => ({
  resend: { emails: { send: vi.fn() } },
  FROM_EMAIL: "test@70v7.es",
}))

vi.mock("@react-email/components", () => ({
  render: vi.fn().mockResolvedValue("<html>test</html>"),
}))

vi.mock("@/emails/OrderConfirmation", () => ({
  default: vi.fn().mockReturnValue("OrderConfirmation"),
}))

vi.mock("@/emails/OrderShipped", () => ({
  default: vi.fn().mockReturnValue("OrderShipped"),
}))

vi.mock("@/emails/OrderProcessing", () => ({
  default: vi.fn().mockReturnValue("OrderProcessing"),
}))

vi.mock("@/emails/PasswordReset", () => ({
  default: vi.fn().mockReturnValue("PasswordReset"),
}))

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}))

vi.mock("bcryptjs", () => ({
  default: {
    hash: vi.fn().mockResolvedValue("$2a$12$hashedpassword"),
    compare: vi.fn().mockResolvedValue(true),
  },
}))

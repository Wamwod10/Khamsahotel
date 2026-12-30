// OCTO confirms authentication failure without creating a payable checkout.
// Treat only its definitive 401/error=2 response as a credential rejection;
// transient network errors and unknown provider results must stay pending.
export function isOctoCredentialRejection(httpStatus, body) {
  return Number(httpStatus) === 401 && Number(body?.error) === 2;
}

export const PAYMENT_UNAVAILABLE_ERROR = Object.freeze({
  code: "PAYMENT_PROVIDER_UNAVAILABLE",
  error: "To'lov servisi vaqtincha ishlamayapti. Iltimos, mehmonxona bilan bog'laning.",
});

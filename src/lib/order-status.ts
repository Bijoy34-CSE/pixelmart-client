// stripe sessions last 30 minutes; without a webhook locally, old pending orders would look stuck
export const displayOrderStatus = (order: { orderStatus: string; createdAt: string }) => {
  const ageMs = Date.now() - new Date(order.createdAt).getTime();
  if (order.orderStatus === "pending" && ageMs > 30 * 60 * 1000) return "expired";
  return order.orderStatus;
};
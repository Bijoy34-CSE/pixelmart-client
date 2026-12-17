const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatPrice = (amount: number) => usd.format(amount);

export const formatFileSize = (bytes: number) => {
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return `${Math.round(bytes / 1024)} KB`;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
};

export const discountPercent = (price: number, discountPrice?: number) =>
  discountPrice != null && discountPrice < price ? Math.round((1 - discountPrice / price) * 100) : 0;
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

export const formatDate = (value: string | Date) => dateFormat.format(new Date(value));
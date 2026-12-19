export type ProductUpdateNotification = {
  productId: string;
  name: string;
  slug: string;
  thumbnail: string;
  note: string;
  createdAt: string;
  unread: boolean;
};

export type NotificationFeed = {
  items: ProductUpdateNotification[];
  unreadCount: number;
};
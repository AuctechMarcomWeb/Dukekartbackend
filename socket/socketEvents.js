/**
 * Socket.io Event Constants
 * Centralized event names for consistency
 */

// ── Connection Events ──────────────────────────────────────────────────────
export const CONNECTION_SUCCESS = "connection-success";
export const ACTIVE_USERS_COUNT = "active-users-count";

// ── Order Events ───────────────────────────────────────────────────────────
export const ORDER_PLACED = "order:placed";
export const ORDER_NEW = "order:new";
export const ORDER_STATUS_REQUEST = "order:status-request";
export const ORDER_STATUS_UPDATED = "order:status-updated";
export const ORDER_ASSIGNED = "order:assigned";
export const ORDER_PICKED_UP = "order:picked-up";
export const ORDER_OUT_FOR_DELIVERY = "order:out-for-delivery";
export const ORDER_DELIVERED = "order:delivered";
export const ORDER_CANCELLED = "order:cancelled";

// ── Admin Events ───────────────────────────────────────────────────────────
export const ADMIN_ORDER_STATUS_UPDATE = "admin:order-status-update";
export const ADMIN_BROADCAST = "admin:broadcast";
export const ADMIN_ANNOUNCEMENT = "admin:announcement";
export const ADMIN_SUPPORT_REPLY = "admin:support-reply";

// ── User Events ────────────────────────────────────────────────────────────
export const USER_LOCATION_UPDATE = "user:location-update";
export const USER_TYPING = "user:typing";
export const USER_ONLINE = "user:online";
export const USER_OFFLINE = "user:offline";

// ── Delivery Events ────────────────────────────────────────────────────────
export const DELIVERY_LOCATION_UPDATE = "delivery:location-update";
export const DELIVERY_PARTNER_ASSIGNED = "delivery:partner-assigned";
export const DELIVERY_STATUS_UPDATE = "delivery:status-update";

// ── Notification Events ────────────────────────────────────────────────────
export const NOTIFICATION_SEND = "notification:send";
export const NOTIFICATION_RECEIVED = "notification:received";
export const NOTIFICATION_READ = "notification:read";

// ── Wallet Events ──────────────────────────────────────────────────────────
export const WALLET_BALANCE_UPDATED = "wallet:balance-updated";
export const WALLET_TRANSACTION_ADDED = "wallet:transaction-added";

// ── Support Chat Events ────────────────────────────────────────────────────
export const SUPPORT_MESSAGE = "support:message";
export const SUPPORT_MESSAGE_RECEIVED = "support:message-received";
export const SUPPORT_REPLY = "support:reply";

// ── Product Events ─────────────────────────────────────────────────────────
export const PRODUCT_STOCK_LOW = "product:stock-low";
export const PRODUCT_OUT_OF_STOCK = "product:out-of-stock";
export const PRODUCT_BACK_IN_STOCK = "product:back-in-stock";

// ── Error Events ───────────────────────────────────────────────────────────
export const ERROR = "error";
export const UNAUTHORIZED = "unauthorized";

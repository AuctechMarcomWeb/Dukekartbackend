import { getIO, emitToUser, emitToAdmins, emitToDeliveryPartner } from "./socketServer.js";
import * as EVENTS from "./socketEvents.js";

/**
 * Socket Helper Functions
 * Centralized functions to emit events from anywhere in the app
 */

// ── Order Related ──────────────────────────────────────────────────────────

/**
 * Notify customer about order status change
 */
export const notifyOrderStatusChange = (customerId, orderData) => {
  emitToUser(customerId, EVENTS.ORDER_STATUS_UPDATED, {
    orderId: orderData.orderId,
    status: orderData.orderStatus,
    statusHistory: orderData.statusHistory,
    timestamp: new Date(),
  });
};

/**
 * Notify all admins about new order
 */
export const notifyNewOrder = (orderData) => {
  emitToAdmins(EVENTS.ORDER_NEW, {
    orderId: orderData.orderId,
    customer: orderData.customer,
    items: orderData.items,
    totalAmount: orderData.totalAmount,
    orderStatus: orderData.orderStatus,
    timestamp: new Date(),
  });
};

/**
 * Notify delivery partner about order assignment
 */
export const notifyDeliveryPartnerAssignment = (partnerId, orderData) => {
  emitToDeliveryPartner(partnerId, EVENTS.ORDER_ASSIGNED, {
    orderId: orderData.orderId,
    customer: orderData.customer,
    deliveryAddress: orderData.deliveryAddress,
    items: orderData.items,
    totalAmount: orderData.totalAmount,
    timestamp: new Date(),
  });
};

/**
 * Notify customer about delivery partner location
 */
export const notifyDeliveryLocation = (customerId, locationData) => {
  emitToUser(customerId, EVENTS.DELIVERY_LOCATION_UPDATE, {
    orderId: locationData.orderId,
    location: locationData.location,
    deliveryPartnerName: locationData.deliveryPartnerName,
    estimatedTime: locationData.estimatedTime,
    timestamp: new Date(),
  });
};

/**
 * Broadcast order cancellation
 */
export const notifyOrderCancellation = (customerId, orderData) => {
  emitToUser(customerId, EVENTS.ORDER_CANCELLED, {
    orderId: orderData.orderId,
    cancellationReason: orderData.cancellationReason,
    refundAmount: orderData.refundAmount,
    refundStatus: orderData.refundStatus,
    timestamp: new Date(),
  });

  // Notify admins as well
  emitToAdmins(EVENTS.ORDER_CANCELLED, {
    orderId: orderData.orderId,
    customerId,
    cancellationReason: orderData.cancellationReason,
    timestamp: new Date(),
  });
};

// ── Wallet Related ─────────────────────────────────────────────────────────

/**
 * Notify user about wallet balance update
 */
export const notifyWalletUpdate = (userId, walletData) => {
  emitToUser(userId, EVENTS.WALLET_BALANCE_UPDATED, {
    balance: walletData.balance,
    lastTransaction: walletData.lastTransaction,
    timestamp: new Date(),
  });
};

/**
 * Notify user about new wallet transaction
 */
export const notifyWalletTransaction = (userId, transactionData) => {
  emitToUser(userId, EVENTS.WALLET_TRANSACTION_ADDED, {
    transaction: transactionData,
    timestamp: new Date(),
  });
};

// ── Notification Related ───────────────────────────────────────────────────

/**
 * Send push notification to user
 */
export const sendPushNotification = (userId, notificationData) => {
  emitToUser(userId, EVENTS.NOTIFICATION_RECEIVED, {
    title: notificationData.title,
    body: notificationData.body,
    data: notificationData.data,
    timestamp: new Date(),
  });
};

/**
 * Broadcast notification to all users
 */
export const broadcastNotification = (notificationData) => {
  const io = getIO();
  io.emit(EVENTS.NOTIFICATION_RECEIVED, {
    title: notificationData.title,
    body: notificationData.body,
    data: notificationData.data,
    timestamp: new Date(),
  });
};

/**
 * Send notification to all admins
 */
export const notifyAdmins = (notificationData) => {
  emitToAdmins(EVENTS.NOTIFICATION_RECEIVED, {
    title: notificationData.title,
    body: notificationData.body,
    data: notificationData.data,
    priority: notificationData.priority || "normal",
    timestamp: new Date(),
  });
};

// ── Product Related ────────────────────────────────────────────────────────

/**
 * Notify admins about low stock
 */
export const notifyLowStock = (productData) => {
  emitToAdmins(EVENTS.PRODUCT_STOCK_LOW, {
    productId: productData._id,
    productName: productData.name,
    currentStock: productData.stock,
    threshold: 10,
    timestamp: new Date(),
  });
};

/**
 * Notify admins about out of stock
 */
export const notifyOutOfStock = (productData) => {
  emitToAdmins(EVENTS.PRODUCT_OUT_OF_STOCK, {
    productId: productData._id,
    productName: productData.name,
    timestamp: new Date(),
  });
};

/**
 * Notify users about product back in stock (wishlist users)
 */
export const notifyBackInStock = (productData, userIds) => {
  userIds.forEach(userId => {
    emitToUser(userId, EVENTS.PRODUCT_BACK_IN_STOCK, {
      productId: productData._id,
      productName: productData.name,
      price: productData.price,
      image: productData.image,
      timestamp: new Date(),
    });
  });
};

// ── Support Chat Related ───────────────────────────────────────────────────

/**
 * Send support message from admin to user
 */
export const sendSupportReply = (userId, message, adminName) => {
  emitToUser(userId, EVENTS.SUPPORT_REPLY, {
    message,
    adminName,
    timestamp: new Date(),
  });
};

/**
 * Notify admins about new support message
 */
export const notifySupportMessage = (userData, message) => {
  emitToAdmins(EVENTS.SUPPORT_MESSAGE_RECEIVED, {
    userId: userData._id,
    userName: userData.name || userData.phone,
    message,
    timestamp: new Date(),
  });
};

// ── Admin Broadcast ────────────────────────────────────────────────────────

/**
 * Send announcement to all users
 */
export const broadcastAnnouncement = (announcementData) => {
  const io = getIO();
  io.emit(EVENTS.ADMIN_ANNOUNCEMENT, {
    title: announcementData.title,
    message: announcementData.message,
    type: announcementData.type, // 'info', 'warning', 'alert'
    actionUrl: announcementData.actionUrl,
    timestamp: new Date(),
  });
};

// ── Error Handling ─────────────────────────────────────────────────────────

/**
 * Send error to specific user
 */
export const sendErrorToUser = (userId, errorMessage) => {
  emitToUser(userId, EVENTS.ERROR, {
    message: errorMessage,
    timestamp: new Date(),
  });
};

export default {
  // Orders
  notifyOrderStatusChange,
  notifyNewOrder,
  notifyDeliveryPartnerAssignment,
  notifyDeliveryLocation,
  notifyOrderCancellation,
  
  // Wallet
  notifyWalletUpdate,
  notifyWalletTransaction,
  
  // Notifications
  sendPushNotification,
  broadcastNotification,
  notifyAdmins,
  
  // Products
  notifyLowStock,
  notifyOutOfStock,
  notifyBackInStock,
  
  // Support
  sendSupportReply,
  notifySupportMessage,
  
  // Broadcast
  broadcastAnnouncement,
  
  // Error
  sendErrorToUser,
};

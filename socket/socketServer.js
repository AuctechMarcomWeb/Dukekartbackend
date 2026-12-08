import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.modal.js";

let io = null;

// Active connections: { userId: socketId }
const activeUsers = new Map();

// Active admin connections: [socketIds]
const activeAdmins = new Set();

// Active delivery partners: { userId: socketId }
const activeDeliveryPartners = new Map();

/**
 * Initialize Socket.io server
 * @param {import('http').Server} server - HTTP server instance
 */
export const initSocketServer = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL?.split(",").map(o => o.trim()) || [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:5173",
        "http://192.168.1.29:3000",
      ],
      credentials: true,
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(" ")[1];
      
      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select("-password -otp");

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.userId = user._id.toString();
      socket.userRole = user.role;
      socket.userName = user.name || user.phone;

      next();
    } catch (error) {
      console.error("❌ Socket auth error:", error.message);
      next(new Error("Invalid or expired token"));
    }
  });

  // Connection handler
  io.on("connection", (socket) => {
    console.log(`✅ User connected: ${socket.userName} (${socket.userId}) | Role: ${socket.userRole}`);

    // Store connection based on role
    if (socket.userRole === "Admin") {
      activeAdmins.add(socket.id);
      socket.join("admin-room");
      console.log(`👑 Admin joined: ${socket.userName}`);
    } else if (socket.userRole === "DeliveryPartner") {
      activeDeliveryPartners.set(socket.userId, socket.id);
      socket.join("delivery-room");
      console.log(`🚚 Delivery partner joined: ${socket.userName}`);
    } else {
      activeUsers.set(socket.userId, socket.id);
      socket.join(`user-${socket.userId}`);
      console.log(`👤 User joined: ${socket.userName}`);
    }

    // Send connection confirmation
    socket.emit("connection-success", {
      message: "Connected to DukeKart real-time server",
      userId: socket.userId,
      role: socket.userRole,
      timestamp: new Date(),
    });

    // Broadcast active users count to admins
    io.to("admin-room").emit("active-users-count", {
      users: activeUsers.size,
      admins: activeAdmins.size,
      deliveryPartners: activeDeliveryPartners.size,
    });

    // ── User Events ────────────────────────────────────────────────────────
    
    // Track user location (for delivery tracking)
    socket.on("user:location-update", (data) => {
      const { latitude, longitude, orderId } = data;
      
      if (socket.userRole === "DeliveryPartner") {
        // Notify admin and customer about delivery partner location
        io.to("admin-room").emit("delivery:location-update", {
          orderId,
          deliveryPartnerId: socket.userId,
          location: { latitude, longitude },
          timestamp: new Date(),
        });

        // Notify customer if order exists
        if (data.customerId) {
          io.to(`user-${data.customerId}`).emit("delivery:location-update", {
            orderId,
            location: { latitude, longitude },
            timestamp: new Date(),
          });
        }
      }
    });

    // User typing indicator (for support chat)
    socket.on("user:typing", (data) => {
      io.to("admin-room").emit("user:typing", {
        userId: socket.userId,
        userName: socket.userName,
        ...data,
      });
    });

    // ── Order Events ───────────────────────────────────────────────────────
    
    // New order placed - notify admin
    socket.on("order:placed", (orderData) => {
      console.log(`📦 New order placed: ${orderData.orderId}`);
      
      io.to("admin-room").emit("order:new", {
        ...orderData,
        timestamp: new Date(),
      });
    });

    // Order status update request
    socket.on("order:status-request", (data) => {
      const { orderId } = data;
      // This will be handled by API, but we can emit to relevant parties
      console.log(`🔄 Order status requested: ${orderId}`);
    });

    // ── Admin Events ───────────────────────────────────────────────────────
    
    // Admin updates order status
    socket.on("admin:order-status-update", (data) => {
      if (socket.userRole !== "Admin") {
        socket.emit("error", { message: "Unauthorized action" });
        return;
      }

      const { orderId, status, customerId, deliveryPartnerId } = data;
      
      // Notify customer
      if (customerId) {
        io.to(`user-${customerId}`).emit("order:status-updated", {
          orderId,
          status,
          timestamp: new Date(),
        });
      }

      // Notify delivery partner
      if (deliveryPartnerId && activeDeliveryPartners.has(deliveryPartnerId)) {
        const deliverySocketId = activeDeliveryPartners.get(deliveryPartnerId);
        io.to(deliverySocketId).emit("order:assigned", {
          orderId,
          status,
          timestamp: new Date(),
        });
      }

      console.log(`✅ Order ${orderId} status updated to: ${status}`);
    });

    // Admin broadcasts message to all users
    socket.on("admin:broadcast", (data) => {
      if (socket.userRole !== "Admin") {
        socket.emit("error", { message: "Unauthorized action" });
        return;
      }

      io.emit("admin:announcement", {
        ...data,
        timestamp: new Date(),
      });

      console.log(`📢 Admin broadcast: ${data.message}`);
    });

    // ── Notification Events ────────────────────────────────────────────────
    
    // Send notification to specific user
    socket.on("notification:send", (data) => {
      const { targetUserId, notification } = data;
      
      if (activeUsers.has(targetUserId)) {
        io.to(`user-${targetUserId}`).emit("notification:received", {
          ...notification,
          timestamp: new Date(),
        });
      }
    });

    // ── Wallet Events ──────────────────────────────────────────────────────
    
    // Wallet balance updated
    socket.on("wallet:balance-updated", (data) => {
      const { userId, balance, transaction } = data;
      
      if (activeUsers.has(userId)) {
        io.to(`user-${userId}`).emit("wallet:balance-updated", {
          balance,
          transaction,
          timestamp: new Date(),
        });
      }
    });

    // ── Support Chat Events ────────────────────────────────────────────────
    
    // User sends message to support
    socket.on("support:message", (data) => {
      io.to("admin-room").emit("support:message-received", {
        userId: socket.userId,
        userName: socket.userName,
        ...data,
        timestamp: new Date(),
      });
    });

    // Admin responds to user
    socket.on("admin:support-reply", (data) => {
      if (socket.userRole !== "Admin") {
        socket.emit("error", { message: "Unauthorized action" });
        return;
      }

      const { targetUserId, message } = data;
      
      if (activeUsers.has(targetUserId)) {
        io.to(`user-${targetUserId}`).emit("support:reply", {
          message,
          adminName: socket.userName,
          timestamp: new Date(),
        });
      }
    });

    // ── Disconnect Handler ─────────────────────────────────────────────────
    
    socket.on("disconnect", (reason) => {
      console.log(`❌ User disconnected: ${socket.userName} | Reason: ${reason}`);

      // Remove from active connections
      if (socket.userRole === "Admin") {
        activeAdmins.delete(socket.id);
      } else if (socket.userRole === "DeliveryPartner") {
        activeDeliveryPartners.delete(socket.userId);
      } else {
        activeUsers.delete(socket.userId);
      }

      // Update active users count
      io.to("admin-room").emit("active-users-count", {
        users: activeUsers.size,
        admins: activeAdmins.size,
        deliveryPartners: activeDeliveryPartners.size,
      });
    });

    // Error handler
    socket.on("error", (error) => {
      console.error(`❌ Socket error for ${socket.userName}:`, error.message);
    });
  });

  console.log("🚀 Socket.io server initialized");
  return io;
};

/**
 * Get Socket.io instance
 */
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized! Call initSocketServer first.");
  }
  return io;
};

/**
 * Emit event to specific user
 */
export const emitToUser = (userId, event, data) => {
  if (!io) return;
  
  if (activeUsers.has(userId)) {
    io.to(`user-${userId}`).emit(event, data);
  }
};

/**
 * Emit event to all admins
 */
export const emitToAdmins = (event, data) => {
  if (!io) return;
  io.to("admin-room").emit(event, data);
};

/**
 * Emit event to specific delivery partner
 */
export const emitToDeliveryPartner = (partnerId, event, data) => {
  if (!io) return;
  
  if (activeDeliveryPartners.has(partnerId)) {
    const socketId = activeDeliveryPartners.get(partnerId);
    io.to(socketId).emit(event, data);
  }
};

/**
 * Broadcast to all connected clients
 */
export const broadcastToAll = (event, data) => {
  if (!io) return;
  io.emit(event, data);
};

/**
 * Get active connections stats
 */
export const getActiveConnections = () => {
  return {
    users: activeUsers.size,
    admins: activeAdmins.size,
    deliveryPartners: activeDeliveryPartners.size,
    total: activeUsers.size + activeAdmins.size + activeDeliveryPartners.size,
  };
};

# 🚀 Socket.io Real-Time Communication Guide

Complete guide for real-time features in DukeKart application.

---

## 📂 File Structure

```
Dukekartbackend/
├── socket/
│   ├── socketServer.js      # Main socket server setup
│   ├── socketEvents.js      # Event name constants
│   └── socketHelpers.js     # Helper functions for emitting events
├── index.js                 # Socket server initialization
└── controllers/
    └── Order/
        └── orderController.js  # Integrated socket notifications

DukekartApp/ (React Native)
├── src/
│   ├── services/
│   │   └── socketService.js    # Socket client service
│   ├── hooks/
│   │   └── useSocket.js        # React hooks for socket
│   └── examples/
│       └── OrderTrackingExample.js

dukekart-admin/ (React)
├── src/
│   ├── services/
│   │   └── socketService.js    # Admin socket service
│   ├── hooks/
│   │   └── useSocket.js        # Admin socket hooks
│   └── examples/
│       └── AdminDashboardExample.jsx
```

---

## 🔧 Backend Setup

### 1. Socket Server Initialization

Socket server is automatically initialized when backend starts:

```javascript
// index.js
import { initSocketServer } from "./socket/socketServer.js";

const httpServer = createServer(app);
initSocketServer(httpServer);
```

### 2. Socket Authentication

All socket connections require JWT authentication:

```javascript
// Client must send token in handshake
socket.handshake.auth.token = "your-jwt-token";
```

### 3. Available Socket Events

#### **Connection Events**
- `connection-success` - Sent after successful connection
- `active-users-count` - Updates active user counts

#### **Order Events**
- `order:new` - New order placed (sent to admins)
- `order:status-updated` - Order status changed (sent to customer)
- `order:cancelled` - Order cancelled
- `order:assigned` - Order assigned to delivery partner

#### **Delivery Events**
- `delivery:location-update` - Delivery partner location updated
- `user:location-update` - User sends location update

#### **Notification Events**
- `notification:received` - Push notification received
- `admin:announcement` - Admin broadcast to all users

#### **Wallet Events**
- `wallet:balance-updated` - Wallet balance changed
- `wallet:transaction-added` - New transaction added

#### **Support Chat Events**
- `support:message` - User sends support message
- `support:message-received` - Admin receives support message
- `support:reply` - Admin responds to user

#### **Product Events**
- `product:stock-low` - Product stock is low (sent to admins)
- `product:out-of-stock` - Product out of stock
- `product:back-in-stock` - Product available again (wishlist users)

---

## 📱 React Native App Usage

### 1. Installation

```bash
cd DukekartApp
npm install socket.io-client
```

### 2. Initialize Socket in App.js

```javascript
import { useEffect } from 'react';
import socketService from './src/services/socketService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  useEffect(() => {
    // Connect socket when user is logged in
    const initSocket = async () => {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        socketService.connect();
      }
    };

    initSocket();

    return () => {
      socketService.disconnect();
    };
  }, []);

  return <YourAppComponents />;
}
```

### 3. Using Socket Hooks

#### **Order Status Updates**

```javascript
import { useOrderStatus } from '../hooks/useSocket';

function OrderDetailsScreen({ orderId }) {
  useOrderStatus((data) => {
    if (data.orderId === orderId) {
      Alert.alert('Order Update', `Status: ${data.status}`);
      // Update UI
    }
  });
}
```

#### **Delivery Tracking**

```javascript
import { useDeliveryTracking } from '../hooks/useSocket';

function TrackOrderScreen({ orderId }) {
  const [location, setLocation] = useState(null);

  useDeliveryTracking((data) => {
    if (data.orderId === orderId) {
      setLocation(data.location);
      // Update map marker
    }
  });
}
```

#### **Real-time Notifications**

```javascript
import { useNotifications } from '../hooks/useSocket';

function HomeScreen() {
  useNotifications((notification) => {
    console.log('New notification:', notification);
    // Show in-app notification
  });
}
```

#### **Wallet Updates**

```javascript
import { useWalletUpdates } from '../hooks/useSocket';

function WalletScreen() {
  useWalletUpdates((data) => {
    console.log('Wallet updated:', data.balance);
    setWalletBalance(data.balance);
  });
}
```

---

## 💻 Admin Panel Usage

### 1. Installation

```bash
cd dukekart-admin
npm install socket.io-client
```

### 2. Initialize Socket in App.js

```javascript
import { useSocket } from './hooks/useSocket';

function App() {
  const { socket, isConnected } = useSocket();

  return (
    <div>
      <ConnectionStatus connected={isConnected} />
      <Dashboard />
    </div>
  );
}
```

### 3. Using Admin Socket Features

#### **New Order Notifications**

```javascript
import { useNewOrders } from '../hooks/useSocket';
import toast from 'react-hot-toast';

function Dashboard() {
  useNewOrders((orderData) => {
    toast.success(`New Order #${orderData.orderId}`);
    // Play sound
    new Audio('/notification.mp3').play();
    // Update orders list
  });
}
```

#### **Active Users Monitor**

```javascript
import { useActiveUsers } from '../hooks/useSocket';

function AdminHeader() {
  const [stats, setStats] = useState({});

  useActiveUsers((data) => {
    setStats(data);
  });

  return (
    <div>
      <span>👥 Users: {stats.users}</span>
      <span>🚚 Delivery: {stats.deliveryPartners}</span>
    </div>
  );
}
```

#### **Update Order Status**

```javascript
import adminSocketService from '../services/socketService';

function OrderActions({ order }) {
  const handleConfirm = () => {
    // Update via API
    await updateOrderAPI(order.orderId, 'Confirmed');
    
    // Notify customer via socket
    adminSocketService.updateOrderStatus(
      order.orderId,
      'Confirmed',
      order.customerId
    );
  };
}
```

#### **Broadcast Announcements**

```javascript
import adminSocketService from '../services/socketService';

function BroadcastPanel() {
  const handleBroadcast = () => {
    adminSocketService.broadcastAnnouncement(
      'Flash Sale!',
      '50% off on all vegetables for next 2 hours',
      'alert',
      '/offers'
    );
  };
}
```

#### **Support Chat**

```javascript
import { useSupportMessages } from '../hooks/useSocket';
import adminSocketService from '../services/socketService';

function SupportChat() {
  useSupportMessages((message) => {
    console.log('New support message:', message);
    // Add to chat list
  });

  const sendReply = (userId, message) => {
    adminSocketService.sendSupportReply(userId, message);
  };
}
```

---

## 🔥 Real-World Examples

### Example 1: Live Order Tracking

```javascript
// Customer App - Track delivery in real-time
import React, { useState } from 'react';
import MapView, { Marker } from 'react-native-maps';
import { useDeliveryTracking } from '../hooks/useSocket';

function LiveTrackingScreen({ orderId }) {
  const [deliveryLocation, setDeliveryLocation] = useState(null);

  useDeliveryTracking((data) => {
    if (data.orderId === orderId) {
      setDeliveryLocation(data.location);
    }
  });

  return (
    <MapView initialRegion={customerLocation}>
      {deliveryLocation && (
        <Marker
          coordinate={deliveryLocation}
          title="Delivery Partner"
          description="Your order is on the way"
        />
      )}
    </MapView>
  );
}
```

### Example 2: Admin Order Management

```javascript
// Admin Panel - Real-time order management
import React, { useState, useEffect } from 'react';
import { useNewOrders } from '../hooks/useSocket';

function OrdersBoard() {
  const [pendingOrders, setPendingOrders] = useState([]);

  useNewOrders((order) => {
    // Add new order to pending list
    setPendingOrders(prev => [order, ...prev]);
    
    // Show notification
    showNotification(`New order from ${order.customer.name}`);
    
    // Play alert sound
    playSound();
  });

  return (
    <div>
      <h2>Pending Orders ({pendingOrders.length})</h2>
      {pendingOrders.map(order => (
        <OrderCard key={order.orderId} order={order} />
      ))}
    </div>
  );
}
```

### Example 3: Stock Alerts

```javascript
// Admin Panel - Low stock alerts
import { useStockAlerts } from '../hooks/useSocket';

function InventoryDashboard() {
  useStockAlerts(
    (product) => {
      // Low stock alert
      toast.warning(`${product.productName} is low on stock (${product.currentStock} left)`);
    },
    (product) => {
      // Out of stock alert
      toast.error(`${product.productName} is out of stock!`);
    }
  );
}
```

---

## 🛠️ Testing Socket.io

### Using Browser Console (Admin Panel)

```javascript
// Open browser console on admin panel
const socket = io('http://localhost:5000', {
  auth: { token: 'your-jwt-token' }
});

socket.on('connect', () => {
  console.log('Connected:', socket.id);
});

socket.on('order:new', (data) => {
  console.log('New order:', data);
});
```

### Testing Events from Backend

```javascript
// In any controller or cron job
import { notifyNewOrder } from '../socket/socketHelpers.js';

// Emit new order notification
notifyNewOrder({
  orderId: 'ORD-2024-000001',
  customer: { name: 'John', phone: '1234567890' },
  totalAmount: 500,
});
```

---

## 🔒 Security Best Practices

1. **Authentication Required** - All socket connections require valid JWT
2. **Role-Based Access** - Admin events only accessible to admin role
3. **Rate Limiting** - Prevent socket event spam
4. **Input Validation** - Validate all event data
5. **Connection Timeout** - Auto-disconnect inactive connections

---

## 🐛 Debugging

### Enable Socket Logs

```javascript
// Backend
localStorage.debug = 'socket.io:*';

// React Native
import { io } from 'socket.io-client';
const socket = io(URL, {
  debug: true
});
```

### Common Issues

**Issue**: Socket not connecting
- **Solution**: Check JWT token, CORS settings, server URL

**Issue**: Events not received
- **Solution**: Verify event names match, check authentication

**Issue**: Multiple connections
- **Solution**: Disconnect on component unmount properly

---

## 📊 Performance Tips

1. **Connection Pooling** - Reuse single socket connection
2. **Event Batching** - Group multiple updates
3. **Selective Listening** - Only subscribe to needed events
4. **Cleanup** - Remove listeners on unmount
5. **Reconnection Strategy** - Exponential backoff

---

## 🚦 Production Checklist

- [ ] SSL/TLS enabled (wss:// instead of ws://)
- [ ] CORS properly configured
- [ ] Authentication implemented
- [ ] Rate limiting active
- [ ] Error handling in place
- [ ] Logging configured
- [ ] Load balancer supports WebSocket
- [ ] Socket.io Redis adapter for scaling (optional)

---

## 📚 Resources

- [Socket.io Documentation](https://socket.io/docs/v4/)
- [Socket.io Client API](https://socket.io/docs/v4/client-api/)
- [React Native WebSocket](https://reactnative.dev/docs/network)

---

**Setup Complete! 🎉**

Your DukeKart app now has full real-time capabilities for:
- Order tracking
- Live notifications
- Admin alerts
- Support chat
- Delivery tracking
- Wallet updates
- Product alerts

// server/sockets/index.js
const logger = require('../utils/logger');

let _io = null;

const initSocket = (io) => {
  _io = io;

  io.on('connection', (socket) => {
    logger.debug(`Socket connected: ${socket.id}`);

    socket.on('join:admin', () => {
      socket.join('admins');
      logger.debug(`Socket ${socket.id} joined admins room`);
    });

    socket.on('join:user', (userId) => {
      socket.join(`user:${userId}`);
      logger.debug(`Socket ${socket.id} joined user:${userId} room`);
    });

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });
};

const notifyAdmin = (event, data) => {
  if (!_io) return;
  _io.to('admins').emit(event, data);
};

const notifyUser = (userId, event, data) => {
  if (!_io) return;
  _io.to(`user:${userId}`).emit(event, data);
};

const getStatusMessage = (status) => {
  const msgs = {
    placed:     '🎉 Your order has been placed successfully!',
    confirmed:  '✅ Your order has been confirmed.',
    processing: '📦 Your order is being processed.',
    shipped:    '🚚 Your order has been shipped!',
    delivered:  '🎁 Your order is delivered! Please record your unboxing video now to enable returns.',
    cancelled:  'Your order has been cancelled.',
  };
  return msgs[status] || `Order status updated to ${status}`;
};

const broadcastOrderStatus = (order, status) => {
  if (order.user) {
    notifyUser(order.user.toString(), 'order:status', {
      orderId:     order._id,
      orderNumber: order.orderNumber,
      status,
      message:     getStatusMessage(status),
    });
  }
  notifyAdmin('order:status_changed', {
    orderId:     order._id,
    orderNumber: order.orderNumber,
    status,
  });
};

module.exports = { initSocket, notifyAdmin, notifyUser, broadcastOrderStatus, getStatusMessage };

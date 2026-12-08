import { Router } from 'express';
import {
  createAssessment,
  deleteAssessment,
  getAllAssessments,
  getAssessmentsByShop,
  updateAssessment,
} from '../controllers/assessmentController.ts';
import {
  getAdminStatus,
  getMe,
  getProfile,
  loginAdmin,
  loginUser,
  registerUser,
  setupAdmin,
  updateProfile,
} from '../controllers/authController.ts';
import { getDashboardAssessments, getDashboardStats } from '../controllers/dashboardController.ts';
import {
  addAdminDeliveryReply,
  addUserDeliveryMessage,
  createDeliveryChat,
  getDeliveryChatThread,
  listAllDeliveryChats,
  updateDeliveryChatStatus,
} from '../controllers/deliveryController.ts';
import { downloadDatabaseFile } from '../controllers/downloadController.ts';
import { addFavorite, getFavorites, removeFavorite } from '../controllers/favoriteController.ts';
import {
  createReview,
  deleteReview,
  getAllReviews,
  getReviewsByShop,
  updateReview,
} from '../controllers/reviewController.ts';
import {
  createService,
  deleteService,
  getAllServices,
  getServicesByShop,
  updateService,
} from '../controllers/serviceController.ts';
import {
  createShop,
  deleteShop,
  getAllShops,
  getShopById,
  updateShop,
} from '../controllers/shopController.ts';
import { requireAdmin, requireAuth } from '../middlewares/auth.ts';

const router = Router();

// Pet Shops
router.get('/shops', getAllShops);
router.get('/shops/:id', getShopById);
router.post('/shops', requireAdmin, createShop);
router.put('/shops/:id', requireAdmin, updateShop);
router.delete('/shops/:id', requireAdmin, deleteShop);

// Services
router.get('/services', getAllServices);
router.get('/services/shop/:shopId', getServicesByShop);
router.post('/services', requireAdmin, createService);
router.put('/services/:id', requireAdmin, updateService);
router.delete('/services/:id', requireAdmin, deleteService);

// Reviews
router.get('/reviews', getAllReviews);
router.get('/reviews/shop/:shopId', getReviewsByShop);
router.post('/reviews', requireAdmin, createReview);
router.put('/reviews/:id', requireAdmin, updateReview);
router.delete('/reviews/:id', requireAdmin, deleteReview);

// Assessments
router.get('/assessments', getAllAssessments);
router.get('/assessments/shop/:shopId', getAssessmentsByShop);
router.post('/assessments', requireAdmin, createAssessment);
router.put('/assessments/:id', requireAdmin, updateAssessment);
router.delete('/assessments/:id', requireAdmin, deleteAssessment);

// Auth
router.post('/auth/register', registerUser);
router.post('/auth/login', loginUser);
router.get('/auth/me', requireAuth, getMe);
router.get('/auth/profile', requireAuth, getProfile);
router.put('/auth/profile', requireAuth, updateProfile);
router.get('/auth/admin/status', getAdminStatus);
router.post('/auth/admin/setup', setupAdmin);
router.post('/auth/admin/login', loginAdmin);

// Favorites
router.get('/favorites', requireAuth, getFavorites);
router.post('/favorites', requireAuth, addFavorite);
router.delete('/favorites/:shopId', requireAuth, removeFavorite);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/assessments', getDashboardAssessments);

// Delivery & Assistance Chat
router.get('/delivery-chats', requireAdmin, listAllDeliveryChats);
router.post('/delivery-chats', createDeliveryChat);
router.get('/delivery-chats/thread/:id', getDeliveryChatThread);
router.post('/delivery-chats/:id/messages', addUserDeliveryMessage);
router.post('/delivery-chats/:id/reply', requireAdmin, addAdminDeliveryReply);
router.put('/delivery-chats/:id/status', requireAdmin, updateDeliveryChatStatus);

// Admin Database File Downloads
router.get('/admin/downloads/:fileKey', requireAdmin, downloadDatabaseFile);

export default router;

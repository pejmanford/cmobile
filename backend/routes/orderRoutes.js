import express from "express";
import {
  addOrderItems,
  getMyOrders,
  getOrderById,
  payOrder,
  deliverOrder,
  cancelOrder,
  getOrders,
  getStats,
} from "../controllers/orderController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").post(protect, addOrderItems).get(protect, admin, getOrders);
router.get("/mine", protect, getMyOrders);
router.get("/stats", protect, admin, getStats);
router.route("/:id").get(protect, getOrderById);
router.put("/:id/pay", protect, payOrder);
router.put("/:id/deliver", protect, admin, deliverOrder);
router.put("/:id/cancel", protect, cancelOrder);

export default router;

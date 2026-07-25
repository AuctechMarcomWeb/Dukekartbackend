import express from "express";
import {
  getStoreSettings,
  updateStoreSettings,
  checkDeliveryServiceability,
  upsertDeliveryZone,
  deleteDeliveryZone,
} from "../controllers/storeSettingsController.js";
import { verifyJWT, authorizeUserType } from "../middlewares/authTypeMiddleware.js";

const router = express.Router();

// ── Public ────────────────────────────────────────────────────────────────────
// Check if delivery is available for a customer's location/pincode
router.post("/serviceability", checkDeliveryServiceability);

// ── Public — basic store info (app home screen needs storeName, location, etc.)
router.get("/", getStoreSettings);

// ── Admin only ─────────────────────────────────────────────────────────────────
router.patch(  "/",               verifyJWT, authorizeUserType("Admin"), updateStoreSettings);
router.post(   "/zones",          verifyJWT, authorizeUserType("Admin"), upsertDeliveryZone);
router.delete( "/zones/:zoneId",  verifyJWT, authorizeUserType("Admin"), deleteDeliveryZone);

export default router;

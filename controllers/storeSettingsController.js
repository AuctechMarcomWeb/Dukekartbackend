import StoreSettings from "../models/StoreSettings.modal.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asynchandler.js";
import { checkServiceability } from "../utils/geoUtils.js";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/store-settings
// Returns the singleton settings document (creates default if not exists)
// ─────────────────────────────────────────────────────────────────────────────
export const getStoreSettings = asyncHandler(async (req, res) => {
  let settings = await StoreSettings.findOne().lean();

  if (!settings) {
    // First-time: create default
    settings = await StoreSettings.create({});
    settings = settings.toObject();
  }

  return res.status(200).json(new apiResponse(200, settings, "Store settings fetched"));
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/store-settings
// Update store settings (admin only)
// ─────────────────────────────────────────────────────────────────────────────
export const updateStoreSettings = asyncHandler(async (req, res) => {
  const allowed = [
    "storeName",
    "storePhone",
    "storeEmail",
    "storeDescription",
    "logoUrl",
    "address",
    "propertyLocation",
    "location",
    "maxDeliveryRadiusKm",
    "serviceabilityMode",
    "serviceablePincodes",
    "deliveryZones",
    "minOrderAmount",
    "isClosed",
    "closedMessage",
  ];

  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  // Validate location coordinates if provided
  if (updates.location) {
    const coords = updates.location?.coordinates;
    if (!Array.isArray(coords) || coords.length !== 2) {
      return res.status(400).json(new apiResponse(400, null, "location.coordinates must be [lng, lat]"));
    }
    const [lng, lat] = coords;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return res.status(400).json(new apiResponse(400, null, "Invalid coordinates"));
    }
  }

  // Validate maxDeliveryRadiusKm
  if (updates.maxDeliveryRadiusKm !== undefined) {
    const r = Number(updates.maxDeliveryRadiusKm);
    if (isNaN(r) || r < 0) {
      return res.status(400).json(new apiResponse(400, null, "maxDeliveryRadiusKm must be a non-negative number"));
    }
    updates.maxDeliveryRadiusKm = r;
  }

  const settings = await StoreSettings.findOneAndUpdate(
    {},
    { $set: updates },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  return res.status(200).json(new apiResponse(200, settings, "Store settings updated"));
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/store-settings/serviceability
// Public endpoint — check if delivery is available for a customer location
// Body: { lat, lng, pinCode }
// ─────────────────────────────────────────────────────────────────────────────
export const checkDeliveryServiceability = asyncHandler(async (req, res) => {
  const { lat, lng, pinCode } = req.body;

  const parsedLat = lat !== undefined ? Number(lat) : undefined;
  const parsedLng = lng !== undefined ? Number(lng) : undefined;

  if ((parsedLat !== undefined && isNaN(parsedLat)) || (parsedLng !== undefined && isNaN(parsedLng))) {
    return res.status(400).json(new apiResponse(400, null, "lat and lng must be valid numbers"));
  }

  const settings = await StoreSettings.findOne().lean();

  if (!settings) {
    // Store not configured — allow delivery everywhere
    return res.status(200).json(
      new apiResponse(200, { available: true, zone: null, deliveryCharge: 0, minOrderAmount: 0, message: "Delivery available" }, "OK")
    );
  }

  const result = checkServiceability(
    { lat: parsedLat, lng: parsedLng, pinCode: pinCode?.toString()?.trim() },
    settings
  );

  return res.status(200).json(new apiResponse(200, result, result.message));
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/store-settings/zones (admin) — add or update a delivery zone
// ─────────────────────────────────────────────────────────────────────────────
export const upsertDeliveryZone = asyncHandler(async (req, res) => {
  const { zoneId, name, polygon, pincodes, deliveryCharge, minOrderAmount, isActive, color, sortOrder } = req.body;

  if (!name?.trim()) {
    return res.status(400).json(new apiResponse(400, null, "Zone name is required"));
  }

  const settings = await StoreSettings.findOne();
  if (!settings) {
    return res.status(404).json(new apiResponse(404, null, "Store settings not found"));
  }

  if (zoneId) {
    // Update existing zone
    const zone = settings.deliveryZones.id(zoneId);
    if (!zone) return res.status(404).json(new apiResponse(404, null, "Zone not found"));
    if (name          !== undefined) zone.name           = name.trim();
    if (polygon       !== undefined) zone.polygon        = polygon;
    if (pincodes      !== undefined) zone.pincodes       = pincodes;
    if (deliveryCharge!== undefined) zone.deliveryCharge = Number(deliveryCharge);
    if (minOrderAmount!== undefined) zone.minOrderAmount = Number(minOrderAmount);
    if (isActive      !== undefined) zone.isActive       = isActive;
    if (color         !== undefined) zone.color          = color;
    if (sortOrder     !== undefined) zone.sortOrder      = Number(sortOrder);
  } else {
    // Create new zone
    settings.deliveryZones.push({
      name:           name.trim(),
      polygon:        polygon       || [],
      pincodes:       pincodes      || [],
      deliveryCharge: Number(deliveryCharge ?? 0),
      minOrderAmount: Number(minOrderAmount ?? 0),
      isActive:       isActive      ?? true,
      color:          color         || "#D4AF37",
      sortOrder:      Number(sortOrder ?? 0),
    });
  }

  await settings.save();
  return res.status(200).json(new apiResponse(200, settings.deliveryZones, "Zone saved"));
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/store-settings/zones/:zoneId (admin)
// ─────────────────────────────────────────────────────────────────────────────
export const deleteDeliveryZone = asyncHandler(async (req, res) => {
  const { zoneId } = req.params;
  const settings = await StoreSettings.findOne();
  if (!settings) return res.status(404).json(new apiResponse(404, null, "Store settings not found"));

  const zone = settings.deliveryZones.id(zoneId);
  if (!zone) return res.status(404).json(new apiResponse(404, null, "Zone not found"));

  zone.deleteOne();
  await settings.save();

  return res.status(200).json(new apiResponse(200, settings.deliveryZones, "Zone deleted"));
});

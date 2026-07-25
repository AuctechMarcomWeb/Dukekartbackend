/**
 * Geospatial utility functions
 * No external dependencies — pure math
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Haversine formula: distance in km between two GPS points
 * @param {number} lat1
 * @param {number} lng1
 * @param {number} lat2
 * @param {number} lng2
 * @returns {number} distance in km
 */
export const haversineDistanceKm = (lat1, lng1, lat2, lng2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.asin(Math.sqrt(a));
};

/**
 * Ray-casting algorithm: check if a point is inside a polygon
 * @param {number} lat
 * @param {number} lng
 * @param {Array<[number, number]>} polygon  — array of [lng, lat] pairs (GeoJSON order)
 * @returns {boolean}
 */
export const isPointInPolygon = (lat, lng, polygon) => {
  if (!Array.isArray(polygon) || polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]; // [lng, lat]
    const [xj, yj] = polygon[j];
    // xi/xj = lng, yi/yj = lat
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

/**
 * Check delivery serviceability for a given customer location
 * @param {{ lat: number, lng: number, pinCode: string }} customer
 * @param {object} settings — StoreSettings document (plain object)
 * @returns {{ available: boolean, zone: object|null, deliveryCharge: number, minOrderAmount: number, message: string }}
 */
export const checkServiceability = (customer, settings) => {
  const { lat, lng, pinCode } = customer;
  const {
    serviceabilityMode,
    maxDeliveryRadiusKm,
    serviceablePincodes,
    deliveryZones,
    location,
    minOrderAmount: storeMin,
    isClosed,
    closedMessage,
  } = settings;

  // Store closed
  if (isClosed) {
    return { available: false, zone: null, deliveryCharge: 0, minOrderAmount: 0, message: closedMessage || "Store is currently closed" };
  }

  // ── Mode: pincode ─────────────────────────────────────────────────────────
  if (serviceabilityMode === "pincode") {
    if (!pinCode) {
      return { available: false, zone: null, deliveryCharge: 0, minOrderAmount: 0, message: "PIN code is required" };
    }
    const ok = serviceablePincodes.some((p) => p.trim() === pinCode.trim());
    return {
      available:      ok,
      zone:           null,
      deliveryCharge: 0,
      minOrderAmount: storeMin || 0,
      message:        ok ? "Delivery available" : "We don't deliver to your PIN code yet",
    };
  }

  // ── Mode: zone ────────────────────────────────────────────────────────────
  if (serviceabilityMode === "zone") {
    if (!lat || !lng) {
      return { available: false, zone: null, deliveryCharge: 0, minOrderAmount: 0, message: "Location coordinates required" };
    }
    const activeZones = (deliveryZones || []).filter((z) => z.isActive);

    // Sort by sortOrder ascending
    activeZones.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    for (const zone of activeZones) {
      let match = false;

      // Pincode-restricted zone
      if (zone.pincodes?.length > 0 && pinCode) {
        match = zone.pincodes.some((p) => p.trim() === pinCode.trim());
      }
      // Polygon zone
      else if (zone.polygon?.length >= 3) {
        match = isPointInPolygon(lat, lng, zone.polygon);
      }

      if (match) {
        return {
          available:      true,
          zone:           { _id: zone._id, name: zone.name, color: zone.color },
          deliveryCharge: zone.deliveryCharge,
          minOrderAmount: zone.minOrderAmount || storeMin || 0,
          message:        "Delivery available",
        };
      }
    }

    return {
      available:      false,
      zone:           null,
      deliveryCharge: 0,
      minOrderAmount: 0,
      message:        "We don't deliver to your area yet. We're expanding soon!",
    };
  }

  // ── Mode: radius (default) ────────────────────────────────────────────────
  if (!lat || !lng) {
    return { available: false, zone: null, deliveryCharge: 0, minOrderAmount: 0, message: "Location coordinates required" };
  }
  const storeLat = location?.coordinates?.[1];
  const storeLng = location?.coordinates?.[0];

  if (!storeLat || !storeLng) {
    // Store location not configured — allow all
    return { available: true, zone: null, deliveryCharge: 0, minOrderAmount: storeMin || 0, message: "Delivery available" };
  }

  const distKm = haversineDistanceKm(storeLat, storeLng, lat, lng);
  const radius = maxDeliveryRadiusKm ?? 10;

  return {
    available:      distKm <= radius,
    zone:           null,
    deliveryCharge: 0,
    minOrderAmount: storeMin || 0,
    distanceKm:     Math.round(distKm * 10) / 10,
    message:        distKm <= radius
      ? `Delivery available (${Math.round(distKm * 10) / 10} km away)`
      : `Outside delivery radius (${Math.round(distKm * 10) / 10} km, max ${radius} km)`,
  };
};

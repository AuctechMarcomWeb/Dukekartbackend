import mongoose from "mongoose";

const deliveryZoneSchema = new mongoose.Schema(
  {
    name:           { type: String, required: true, trim: true },
    // Array of { lat, lng } polygon points (clockwise or counter-clockwise)
    polygon:        { type: [[Number]], default: [] }, // [[lng,lat], [lng,lat], ...]
    // Supported pincodes — if non-empty, only these pincodes are serviceable
    pincodes:       { type: [String], default: [] },
    deliveryCharge: { type: Number, default: 0, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    isActive:       { type: Boolean, default: true },
    color:          { type: String, default: "#D4AF37" },
    sortOrder:      { type: Number, default: 0 },
  },
  { _id: true, timestamps: false }
);

const storeSettingsSchema = new mongoose.Schema(
  {
    // ── Basic Info ────────────────────────────────────────────────────────────
    storeName:        { type: String, default: "DukeKart", trim: true },
    storePhone:       { type: String, default: "", trim: true },
    storeEmail:       { type: String, default: "", trim: true, lowercase: true },
    storeDescription: { type: String, default: "", trim: true },
    logoUrl:          { type: String, default: "" },

    // ── Physical Address ──────────────────────────────────────────────────────
    address: { type: String, default: "", trim: true },

    // Human-readable address string from Google Maps picker
    propertyLocation: { type: String, default: "" },

    // GeoJSON Point — store's exact GPS pin
    location: {
      type: {
        type:        { type: String, enum: ["Point"], default: "Point" },
        coordinates: { type: [Number], default: [] }, // [lng, lat]
      },
      default: { type: "Point", coordinates: [] },
    },

    // ── Serviceability ────────────────────────────────────────────────────────
    // Maximum delivery radius in km (used when no zones are defined)
    maxDeliveryRadiusKm: { type: Number, default: 10, min: 0 },

    // Whether radius-based or zone-based serviceability is used
    serviceabilityMode: {
      type:    String,
      enum:    ["radius", "zone", "pincode"],
      default: "radius",
    },

    // List of pincodes serviceable (used when serviceabilityMode = 'pincode')
    serviceablePincodes: { type: [String], default: [] },

    // Delivery zones (used when serviceabilityMode = 'zone')
    deliveryZones: { type: [deliveryZoneSchema], default: [] },

    // ── Order Policies ────────────────────────────────────────────────────────
    minOrderAmount: { type: Number, default: 0, min: 0 },
    isClosed:       { type: Boolean, default: false },
    closedMessage:  { type: String, default: "We are currently closed. Please try again later." },
  },
  {
    timestamps: true,
    // Only one document in the collection — use a singleton pattern
  }
);

// Index for geo queries
storeSettingsSchema.index({ "location": "2dsphere" });

const StoreSettings = mongoose.model("StoreSettings", storeSettingsSchema);
export default StoreSettings;

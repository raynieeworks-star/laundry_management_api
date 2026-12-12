import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    clothingType: {
      type: String,
      required: [true, "Clothing type is required"],
      trim: true,
    },

    material: {
      type: String,
      required: [true, "Clothing material is required"],
      trim: true,
    },

    thickness: {
      type: String,
      required: [true, "Clothing thickness is required"],
      trim: true,
    },

    price: {
      type: Number,
      required: [true, "Service price is required"],
      min: [0, "Price cannot be negative"],
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Service = mongoose.model("Service", serviceSchema);

export default Service;
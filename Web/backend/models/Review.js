const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    customer_id:   { type: Number, required: true, index: true },
    customer_name: { type: String, default: '' },   // denormalised from MySQL
    car_id:        { type: Number, required: true, index: true },
    car_model:     { type: String, default: '' },   // denormalised
    car_variant:   { type: String, default: '' },
    order_id:      { type: Number, required: true, unique: true, index: true },
    rating:        { type: Number, required: true, min: 1, max: 5, index: true },
    comment:       { type: String, default: '' },
    tags:          { type: [String], default: [] },
    helpful_count: { type: Number, default: 0 },
    verified:      { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

// Virtual: computed star label
reviewSchema.virtual('rating_label').get(function () {
  return ['', '★', '★★', '★★★', '★★★★', '★★★★★'][this.rating] || '';
});

module.exports = mongoose.model('Review', reviewSchema);

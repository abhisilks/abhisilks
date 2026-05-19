// server/models/Slide.js
const mongoose = require('mongoose');

const slideSchema = new mongoose.Schema({
  title:     { type: String, default: '' },
  subtitle:  { type: String, default: '' },
  imageUrl:  { type: String, default: '' },
  mediaUrl:  { type: String, default: '' },
  mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
  type:      { type: String, enum: ['offer', 'product', 'category', 'custom'], default: 'custom' },
  linkType:  { type: String, enum: ['product', 'category', 'url'], default: 'url' },
  linkValue: { type: String, default: '' },
  badge:     { type: String, default: '' },
  ctaText:   { type: String, default: 'Shop Now' },
  order:     { type: Number, default: 0 },
  active:    { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

slideSchema.index({ active: 1, order: 1 });

module.exports = mongoose.model('Slide', slideSchema);

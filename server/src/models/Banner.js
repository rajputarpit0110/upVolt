import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Banner title is required'],
    trim: true,
    default: 'Hero Banner'
  },
  image: {
    type: String,
    required: [true, 'Banner image URL is required'],
    trim: true
  },
  mobileImage: {
    type: String,
    trim: true,
    default: ''
  },
  link: {
    type: String,
    trim: true,
    default: '/shop'
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  addedByName: {
    type: String,
    default: 'upVolt Admin'
  },
  addedByUsername: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

export const Banner = mongoose.model('Banner', bannerSchema);


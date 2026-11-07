import mongoose from 'mongoose';
import { Banner } from '../models/Banner.js';
import { AuditLog } from '../models/AuditLog.js';
import { uploadImageToCloudinary } from '../config/cloudinary.js';

// Pre-seeded starter hero banners
export const getInitialBanners = () => [
  {
    title: 'Diwali Mega Sale - Flat 5% OFF (8 Nov - 12 Nov)',
    image: '/images/banners/diwali_offer_banner.jpg',
    mobileImage: '',
    link: '/shop',
    order: 0,
    isActive: true,
    addedByName: 'upVolt Core'
  },
  {
    title: 'Arduino Nano - Compact Power for IoT & Robotics',
    image: '/images/banners/arduino_nano_banner.jpg',
    mobileImage: '',
    link: '/shop?category=Development+Boards',
    order: 1,
    isActive: true,
    addedByName: 'upVolt Core'
  },
  {
    title: 'Smart IoT & Robotics Kits - Hardware + Tested Code',
    image: '/images/banners/iot_robotics_kits_banner.jpg',
    mobileImage: '',
    link: '/shop?category=IoT+Kits',
    order: 2,
    isActive: true,
    addedByName: 'upVolt Core'
  }
];

// GET /api/banners - Public: fetch all active banners (auto-seeds defaults if empty)
export const getBanners = async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1;

    if (isConnected) {
      const count = await Banner.countDocuments();
      if (count === 0) {
        console.log('Seeding initial hero banners...');
        const initial = getInitialBanners();
        await Banner.insertMany(initial);
      }

      const banners = await Banner.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
      return res.status(200).json({
        success: true,
        count: banners.length,
        banners
      });
    }

    // Fallback if DB not connected
    return res.status(200).json({
      success: true,
      count: getInitialBanners().length,
      banners: getInitialBanners().map((b, idx) => ({ ...b, _id: `fallback-banner-${idx + 1}` }))
    });
  } catch (error) {
    console.error('Error fetching hero banners:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve hero banners',
      banners: getInitialBanners()
    });
  }
};

// GET /api/banners/admin - Protected: fetch all banners for admin management
export const getAllBannersAdmin = async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1;

    if (isConnected) {
      const count = await Banner.countDocuments();
      if (count === 0) {
        const initial = getInitialBanners();
        await Banner.insertMany(initial);
      }

      const banners = await Banner.find().sort({ order: 1, createdAt: 1 });
      return res.status(200).json({
        success: true,
        count: banners.length,
        banners
      });
    }

    return res.status(200).json({
      success: true,
      count: getInitialBanners().length,
      banners: getInitialBanners().map((b, idx) => ({ ...b, _id: `fallback-banner-${idx + 1}` }))
    });
  } catch (error) {
    console.error('Error fetching admin banners:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch admin banners'
    });
  }
};

// POST /api/banners - Protected: Add a new hero banner
export const createBanner = async (req, res) => {
  try {
    const { title, image, mobileImage, link, order, isActive } = req.body;

    if (!image || !image.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Banner image is required.'
      });
    }

    // Optimize or upload base64 image to Cloudinary if needed
    let bannerImage = image.trim();
    if (bannerImage.startsWith('data:image')) {
      bannerImage = await uploadImageToCloudinary(bannerImage, 'upvolt/banners');
    }

    let bannerMobileImage = mobileImage?.trim() || '';
    if (bannerMobileImage && bannerMobileImage.startsWith('data:image')) {
      bannerMobileImage = await uploadImageToCloudinary(bannerMobileImage, 'upvolt/banners');
    }

    const adminUser = req.user || {
      _id: new mongoose.Types.ObjectId(),
      name: 'upVolt Admin',
      email: 'admin@upvolt.com',
      username: 'admin',
      role: 'admin'
    };

    // Calculate order if not provided
    let bannerOrder = Number(order);
    if (isNaN(bannerOrder)) {
      const highestOrder = await Banner.findOne().sort({ order: -1 }).select('order');
      bannerOrder = highestOrder ? (highestOrder.order || 0) + 1 : 0;
    }

    const newBanner = new Banner({
      title: title?.trim() || 'Hero Banner',
      image: bannerImage,
      mobileImage: bannerMobileImage,
      link: link?.trim() || '/shop',
      order: bannerOrder,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      addedByName: adminUser.name || 'upVolt Admin',
      addedByUsername: adminUser.username || ''
    });

    const savedBanner = await newBanner.save();

    // Create Audit Log
    try {
      await AuditLog.create({
        action: 'BANNER_ADDED',
        adminId: adminUser._id,
        adminName: adminUser.name,
        adminEmail: adminUser.email,
        adminRole: adminUser.role || 'admin',
        adminUsername: adminUser.username || '',
        targetType: 'Banner',
        targetId: savedBanner._id.toString(),
        targetName: savedBanner.title,
        details: {
          title: savedBanner.title,
          image: savedBanner.image,
          link: savedBanner.link,
          order: savedBanner.order
        }
      });
    } catch (auditErr) {
      console.warn('Failed to write banner add audit log:', auditErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Hero banner created successfully',
      banner: savedBanner
    });
  } catch (error) {
    console.error('Error creating hero banner:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create banner'
    });
  }
};

// PUT /api/banners/:id - Protected: Update an existing hero banner
export const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, image, mobileImage, link, order, isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid banner ID.' });
    }

    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found.' });
    }

    if (image !== undefined && image.trim()) {
      let bannerImage = image.trim();
      if (bannerImage.startsWith('data:image')) {
        bannerImage = await uploadImageToCloudinary(bannerImage, 'upvolt/banners');
      }
      banner.image = bannerImage;
    }

    if (mobileImage !== undefined) {
      let bannerMobile = mobileImage?.trim() || '';
      if (bannerMobile && bannerMobile.startsWith('data:image')) {
        bannerMobile = await uploadImageToCloudinary(bannerMobile, 'upvolt/banners');
      }
      banner.mobileImage = bannerMobile;
    }

    if (title !== undefined) banner.title = title.trim() || banner.title;
    if (link !== undefined) banner.link = link.trim() || '/shop';
    if (order !== undefined) banner.order = Number(order);
    if (isActive !== undefined) banner.isActive = Boolean(isActive);

    const updatedBanner = await banner.save();

    const adminUser = req.user || {
      _id: new mongoose.Types.ObjectId(),
      name: 'upVolt Admin',
      email: 'admin@upvolt.com',
      username: 'admin',
      role: 'admin'
    };

    try {
      await AuditLog.create({
        action: 'BANNER_UPDATED',
        adminId: adminUser._id,
        adminName: adminUser.name,
        adminEmail: adminUser.email,
        adminRole: adminUser.role || 'admin',
        adminUsername: adminUser.username || '',
        targetType: 'Banner',
        targetId: updatedBanner._id.toString(),
        targetName: updatedBanner.title,
        details: {
          title: updatedBanner.title,
          link: updatedBanner.link,
          order: updatedBanner.order,
          isActive: updatedBanner.isActive
        }
      });
    } catch (auditErr) {
      console.warn('Failed to write banner update audit log:', auditErr.message);
    }

    return res.status(200).json({
      success: true,
      message: 'Banner updated successfully',
      banner: updatedBanner
    });
  } catch (error) {
    console.error('Error updating banner:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update banner'
    });
  }
};

// DELETE /api/banners/:id - Protected: Remove a banner
export const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid banner ID.' });
    }

    const banner = await Banner.findByIdAndDelete(id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found.' });
    }

    const adminUser = req.user || {
      _id: new mongoose.Types.ObjectId(),
      name: 'upVolt Admin',
      email: 'admin@upvolt.com',
      username: 'admin',
      role: 'admin'
    };

    try {
      await AuditLog.create({
        action: 'BANNER_DELETED',
        adminId: adminUser._id,
        adminName: adminUser.name,
        adminEmail: adminUser.email,
        adminRole: adminUser.role || 'admin',
        adminUsername: adminUser.username || '',
        targetType: 'Banner',
        targetId: banner._id.toString(),
        targetName: banner.title,
        details: {
          title: banner.title,
          image: banner.image,
          link: banner.link
        }
      });
    } catch (auditErr) {
      console.warn('Failed to write banner delete audit log:', auditErr.message);
    }

    return res.status(200).json({
      success: true,
      message: `Banner "${banner.title}" deleted successfully.`
    });
  } catch (error) {
    console.error('Error deleting banner:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete banner'
    });
  }
};

// PUT /api/banners/reorder - Protected: Reorder banners
export const reorderBanners = async (req, res) => {
  try {
    const { items } = req.body; // Array of { id, order }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid items array.' });
    }

    const updateOps = items.map(item => ({
      updateOne: {
        filter: { _id: item.id || item._id },
        update: { $set: { order: Number(item.order) || 0 } }
      }
    }));

    await Banner.bulkWrite(updateOps);

    const updatedBanners = await Banner.find().sort({ order: 1, createdAt: 1 });
    return res.status(200).json({
      success: true,
      message: 'Banners reordered successfully',
      banners: updatedBanners
    });
  } catch (error) {
    console.error('Error reordering banners:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to reorder banners'
    });
  }
};


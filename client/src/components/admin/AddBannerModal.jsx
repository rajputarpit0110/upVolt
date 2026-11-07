import React, { useState, useRef } from 'react';
import { X, Image as ImageIcon, Sparkles, Upload, Link as LinkIcon, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { createBanner } from '../../services/bannerService';
import { uploadMediaFiles } from '../../services/uploadService';
import { useAuth } from '../../context/AuthContext';
import './BannerModal.css';

export const AddBannerModal = ({ isOpen, onClose, onBannerAdded, nextOrder = 0 }) => {
  const { token, isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    link: '/shop',
    order: nextOrder,
    isActive: true
  });

  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImagePreview(URL.createObjectURL(file));

    try {
      setUploadingImage(true);
      setError('');
      const [uploadedUrl] = await uploadMediaFiles(file);
      if (uploadedUrl) {
        setImageUrl(uploadedUrl);
        setImagePreview(uploadedUrl);
      }
    } catch (err) {
      setError(`Image upload failed: ${err.message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAdmin) {
      setError('Access denied: Only an authorized Admin can add banners.');
      return;
    }

    const finalImage = imageUrl.trim();
    if (!finalImage) {
      setError('Please upload a banner image or enter an image URL.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        title: formData.title.trim() || 'Hero Banner',
        image: finalImage,
        link: formData.link.trim() || '/shop',
        order: Number(formData.order) || 0,
        isActive: Boolean(formData.isActive)
      };

      await createBanner(payload, token);
      setSuccess(true);

      setTimeout(() => {
        if (onBannerAdded) onBannerAdded();
        handleClose();
      }, 700);
    } catch (err) {
      setError(err.message || 'Failed to save hero banner.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      link: '/shop',
      order: nextOrder,
      isActive: true
    });
    setImageUrl('');
    setImagePreview('');
    setError('');
    setSuccess(false);
    onClose();
  };

  return (
    <div className="cc-modal-backdrop" onClick={handleClose}>
      <div className="cc-banner-modal-card" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="cc-modal-header">
          <div className="cc-modal-title-row">
            <div className="cc-modal-icon-badge">
              <ImageIcon size={20} />
            </div>
            <div>
              <h2 className="cc-modal-title">Add Hero Banner</h2>
              <p className="cc-modal-subtitle">Upload a promotional or product banner for homepage carousel</p>
            </div>
          </div>
          <button type="button" className="cc-modal-close-btn" onClick={handleClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Tip Box */}
        <div className="cc-banner-tip">
          <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Pro Tip:</strong> Design text & offers directly inside the banner image. On laptops it renders at half-screen height (~48vh), and on mobile phones it displays at compact swipeable banner height (~190px).
          </span>
        </div>

        {error && (
          <div className="cc-modal-alert cc-modal-alert--error" style={{ marginBottom: 14 }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="cc-modal-alert cc-modal-alert--success" style={{ marginBottom: 14 }}>
            <CheckCircle size={16} />
            <span>Hero banner created successfully!</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Banner Preview Box */}
          <div className="cc-banner-preview-box">
            {imagePreview ? (
              <img src={imagePreview} alt="Banner Preview" className="cc-banner-preview-img" />
            ) : (
              <div className="cc-banner-empty-preview">
                <ImageIcon size={32} />
                <span>No image selected yet</span>
              </div>
            )}
          </div>

          {/* Upload Button & URL Row */}
          <div className="cc-form-group">
            <label className="cc-label">
              Banner Image <span className="cc-required">*</span>
            </label>
            <div className="cc-banner-upload-row">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileSelect}
              />
              <button
                type="button"
                className="cc-banner-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
              >
                {uploadingImage ? <Loader2 size={16} className="cc-spin" /> : <Upload size={16} />}
                <span>{uploadingImage ? 'Uploading to CDN...' : 'Upload Image'}</span>
              </button>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>OR paste direct URL below:</span>
            </div>
            <input
              type="text"
              className="cc-input"
              style={{ marginTop: 8 }}
              placeholder="https://res.cloudinary.com/... or /images/..."
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setImagePreview(e.target.value);
              }}
            />
          </div>

          {/* Title & Click Target Link */}
          <div className="cc-banner-form-grid">
            <div className="cc-form-group">
              <label className="cc-label">
                Banner Title / Label
              </label>
              <input
                type="text"
                name="title"
                className="cc-input"
                placeholder="e.g. Smart IoT Kits Offer"
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div className="cc-form-group">
              <label className="cc-label">
                Click Target Link
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  name="link"
                  className="cc-input"
                  placeholder="/shop or /shop?category=Sensors"
                  value={formData.link}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Order and Active Switch */}
          <div className="cc-banner-form-grid">
            <div className="cc-form-group">
              <label className="cc-label">
                Display Order
              </label>
              <input
                type="number"
                name="order"
                className="cc-input"
                min="0"
                value={formData.order}
                onChange={handleChange}
              />
            </div>

            <div className="cc-form-group" style={{ display: 'flex', alignItems: 'center', paddingTop: 24 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, accentColor: '#2563EB', cursor: 'pointer' }}
                />
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Active (Visible on homepage)</span>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="cc-modal-actions" style={{ marginTop: 20 }}>
            <button
              type="button"
              className="cc-btn cc-btn--secondary"
              onClick={handleClose}
              disabled={loading || uploadingImage}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cc-btn cc-btn--primary"
              disabled={loading || uploadingImage}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="cc-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Add Banner</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


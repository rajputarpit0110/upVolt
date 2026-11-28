import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { ProductCard } from '../components/product/ProductCard';
import { Button } from '../components/common/Button';
import SEO from '../components/common/SEO';
import { Heart, ArrowRight, ShoppingBag } from 'lucide-react';
import './Wishlist.css';

export const Wishlist = () => {
  const { wishlistItems } = useWishlist();

  if (wishlistItems.length === 0) {
    return (
      <div className="cc-page cc-wishlist-empty-page">
        <SEO
          title="Your Wishlist | upVolt"
          description="Save components, sensors, and dev boards for your upcoming college projects."
        />
        <div className="container">
          <div className="cc-wishlist-empty-box glass-panel">
            <div className="cc-wishlist-empty-icon">
              <Heart size={42} />
            </div>
            <h2>Your Wishlist is Empty</h2>
            <p>Save components, sensors, and dev boards you plan to use for upcoming college projects.</p>
            <Link to="/shop">
              <Button variant="glow" size="lg" icon={<ArrowRight size={18} />} iconPosition="right">
                Explore Catalog
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cc-page cc-wishlist-page">
      <SEO
        title={`Saved Components (${wishlistItems.length}) | upVolt`}
        description="Your saved IoT, Robotics, and Electronic components on upVolt."
      />
      <div className="container">
        <div className="cc-wishlist-header">
          <div>
            <h1 className="cc-wishlist-title">Your Saved Components ({wishlistItems.length})</h1>
            <p className="cc-wishlist-subtitle">Quick access to hardware modules saved for your next build.</p>
          </div>
          <Link to="/shop">
            <Button variant="outline" size="sm" icon={<ShoppingBag size={15} />}>
              Browse More
            </Button>
          </Link>
        </div>

        <div className="cc-wishlist-grid">
          {wishlistItems.map((product, idx) => (
            <ProductCard key={product._id || product.id || product.sku || `wish-${idx}`} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

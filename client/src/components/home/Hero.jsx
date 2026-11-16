import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchBanners, DEFAULT_BANNERS } from '../../services/bannerService';
import './Hero.css';

export const Hero = () => {
  const [banners, setBanners] = useState(DEFAULT_BANNERS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Touch swipe tracking refs
  const touchStartXRef = useRef(0);
  const touchEndXRef = useRef(0);
  const touchStartYRef = useRef(0);
  const touchEndYRef = useRef(0);
  const isSwipingRef = useRef(false);

  // Fetch active banners from backend (MongoDB)
  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const data = await fetchBanners();
        if (isMounted && data?.banners && data.banners.length > 0) {
          setBanners(data.banners);
        }
      } catch (err) {
        console.warn('Failed to fetch hero banners, using defaults:', err);
      }
    };
    load();
    return () => { isMounted = false; };
  }, []);

  // Safe navigation handlers
  const totalSlides = banners.length;

  const nextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (idx) => {
    if (idx >= 0 && idx < totalSlides) {
      setCurrentIndex(idx);
    }
  };

  // Auto-advance carousel smoothly if more than 1 banner
  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 4500);

    return () => clearInterval(timer);
  }, [totalSlides, isPaused]);

  // Touch Swipe Handlers for Mobile ("hath se mobile pe khud bhi image change krr sko")
  const handleTouchStart = (e) => {
    if (totalSlides <= 1) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    touchEndXRef.current = e.touches[0].clientX;
    touchEndYRef.current = e.touches[0].clientY;
    isSwipingRef.current = true;
    setIsPaused(true);
  };

  const handleTouchMove = (e) => {
    if (!isSwipingRef.current) return;
    touchEndXRef.current = e.touches[0].clientX;
    touchEndYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    if (!isSwipingRef.current || totalSlides <= 1) {
      setIsPaused(false);
      return;
    }

    const deltaX = touchStartXRef.current - touchEndXRef.current;
    const deltaY = touchStartYRef.current - touchEndYRef.current;

    // Only swipe if horizontal distance is dominant and > 40px
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {
      if (deltaX > 0) {
        // Swiped Left -> Next Slide
        nextSlide();
      } else {
        // Swiped Right -> Previous Slide
        prevSlide();
      }
    }

    isSwipingRef.current = false;
    setTimeout(() => setIsPaused(false), 800);
  };

  // Keyboard navigation support
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      prevSlide();
    } else if (e.key === 'ArrowRight') {
      nextSlide();
    }
  };

  if (!banners || banners.length === 0) return null;

  return (
    <section
      className="cc-hero-banner-section"
      aria-label="Promotional Hero Banners"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="container cc-hero-banner-container">
        <div
          className="cc-hero-banner-carousel"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Slides Track */}
          <div className="cc-hero-banner-slides">
            {banners.map((banner, index) => {
              const isActive = index === currentIndex;
              const linkUrl = banner.link?.trim() || '/shop';
              const isExternal = linkUrl.startsWith('http://') || linkUrl.startsWith('https://');

              const SlideContent = (
                <div
                  key={banner._id || index}
                  className={`cc-hero-banner-slide ${isActive ? 'cc-hero-banner-slide--active' : ''}`}
                  aria-hidden={!isActive}
                >
                  <div
                    className="cc-hero-banner-backdrop"
                    style={{ backgroundImage: `url(${banner.image})` }}
                    aria-hidden="true"
                  />
                  <picture className="cc-hero-banner-picture">
                    {banner.mobileImage && (
                      <source media="(max-width: 768px)" srcSet={banner.mobileImage} />
                    )}
                    <img
                      src={banner.image}
                      alt={banner.title || `Hero banner ${index + 1}`}
                      className="cc-hero-banner-img"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      decoding="async"
                    />
                  </picture>
                </div>
              );

              return isExternal ? (
                <a
                  key={banner._id || index}
                  href={linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`cc-hero-banner-link ${isActive ? 'cc-hero-banner-link--active' : ''}`}
                  tabIndex={isActive ? 0 : -1}
                >
                  {SlideContent}
                </a>
              ) : (
                <Link
                  key={banner._id || index}
                  to={linkUrl}
                  className={`cc-hero-banner-link ${isActive ? 'cc-hero-banner-link--active' : ''}`}
                  tabIndex={isActive ? 0 : -1}
                >
                  {SlideContent}
                </Link>
              );
            })}
          </div>

          {/* Desktop Left / Right Arrow Buttons (Shown when 2+ slides) */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                className="cc-hero-nav-arrow cc-hero-nav-arrow--prev"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  prevSlide();
                }}
                aria-label="Previous Banner"
              >
                <ChevronLeft size={22} />
              </button>

              <button
                type="button"
                className="cc-hero-nav-arrow cc-hero-nav-arrow--next"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  nextSlide();
                }}
                aria-label="Next Banner"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}

          {/* Pagination Dots (Shown when 2+ slides) */}
          {totalSlides > 1 && (
            <div className="cc-hero-banner-dots" role="tablist" aria-label="Banner slides pagination">
              {banners.map((banner, i) => (
                <button
                  key={banner._id || i}
                  type="button"
                  role="tab"
                  className={`cc-hero-banner-dot ${i === currentIndex ? 'cc-hero-banner-dot--active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    goToSlide(i);
                  }}
                  aria-label={`Go to slide ${i + 1} of ${totalSlides}`}
                  aria-selected={i === currentIndex}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

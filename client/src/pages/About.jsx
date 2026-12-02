import React from 'react';
import SEO from '../components/common/SEO';
import { Button } from '../components/common/Button';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { getWhatsAppLink } from '../utils/constants';
import { Cpu, Users, Target } from 'lucide-react';
import { MentorsSection } from '../components/home/MentorsSection';
import { FoundersSection } from '../components/about/FoundersSection';
import './About.css';

export const About = () => {
  return (
    <div className="cc-page cc-about-page">
      <SEO 
        title="About Us | upVolt - India's Student Tech Platform" 
        description="Learn more about upVolt, our mission to democratize hardware innovation, and the mentors empowering the next generation of builders, makers, and engineers." 
        keywords="about upvolt, electronic components startup, hardware innovation India, maker community, engineering students, robotics"
      />
      <div className="container">
        <div className="cc-about-hero">
          <span className="cc-about-eyebrow">ABOUT UPVOLT</span>
          <h1 className="cc-about-title">
            Empowering the Next Generation of <span className="gradient-text-blue">Builders & Makers</span>
          </h1>
          <p className="cc-about-subtitle">
            "Powering Ideas. Connecting Possibilities." We are a dedicated student technology platform founded to eliminate the friction in obtaining genuine hardware components, sensors, and practical guidance.
          </p>
        </div>

        {/* Mission / Vision Cards */}
        <div className="cc-about-cards-grid">
          <div className="glass-panel cc-about-card">
            <div className="cc-about-card__icon cc-about-card__icon--blue">
              <Target size={24} />
            </div>
            <h3>Our Mission</h3>
            <p>
              To ensure every engineering student and maker across Delhi has rapid access to affordable, tested IoT hardware and mentorship right at their college or hostel doorstep.
            </p>
          </div>

          <div className="glass-panel cc-about-card">
            <div className="cc-about-card__icon cc-about-card__icon--green">
              <Cpu size={24} />
            </div>
            <h3>Our Philosophy</h3>
            <p>
              Learning happens by touching wires, burning occasional LEDs, and fixing bugs together. We don't just ship boxes; we support you from project concept to final exhibition demo.
            </p>
          </div>

          <div className="glass-panel cc-about-card">
            <div className="cc-about-card__icon cc-about-card__icon--purple">
              <Users size={24} />
            </div>
            <h3>Student Community</h3>
            <p>
              Joined by 5,000+ student makers from 100+ colleges across Delhi who share code, project schematics, and collaborate on hackathon innovations.
            </p>
          </div>
        </div>

        {/* Founders & Leadership Section */}
        <FoundersSection />

        {/* Mentors Section */}
        <MentorsSection />

        {/* CTA banner */}
        <div className="glass-panel cc-about-cta">
          <h2>Ready to Build Your Next Big Idea?</h2>
          <p>
            Connect with our student mentors directly over WhatsApp for free component selection advice.
          </p>
          <a
            href={getWhatsAppLink('Hi upVolt team! I read about your mission and would love to collaborate/get project advice.')}
            target="_blank"
            rel="noopener noreferrer"
            className="cc-about-cta-link"
          >
            <Button variant="whatsapp" size="lg" icon={<WhatsAppIcon size={18} />}>
              Connect with upVolt Mentors on WhatsApp
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
};

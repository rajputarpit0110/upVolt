import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import SEO from '../components/common/SEO';
import { Button } from '../components/common/Button';
import { submitAmbassadorApplication } from '../services/ambassadorService';
import {
  Award,
  Gift,
  TrendingUp,
  Users,
  Briefcase,
  Star,
  Cpu,
  Megaphone,
  Network,
  Share2,
  Calendar,
  MessageSquare,
  CheckCircle2,
  Sparkles,
  Rocket,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  Mail,
  ExternalLink,
  AlertCircle,
  Copy,
  Check,
  Building,
  GraduationCap,
  MapPin,
  Phone,
  User,
  Compass
} from 'lucide-react';
import './Careers.css';

const INITIAL_FORM_STATE = {
  fullName: '',
  email: '',
  phone: '',
  gender: '',
  city: '',
  collegeName: '',
  collegeLocation: '',
  branch: '',
  academicYear: '1st Year',
  rollNumber: '',
  iotKnowledgeLevel: 'Beginner – No prior knowledge',
  interestIotRobotics: 'Yes',
  workedOnProjects: 'No',
  projectDescription: '',
  networkReach: '30–50',
  hasActiveNetwork: 'Yes',
  hasIotCurriculum: 'Yes',
  hasIotClub: 'Planning to Start',
  hasRoboticsClub: 'Planning to Start',
  associatedWithClub: 'No',
  clubName: '',
  whyAmbassador: '',
  howPromote: '',
  linkedinUrl: '',
  instagramUrl: '',
  additionalInfo: '',
  agreedToTerms: false
};

export const Careers = () => {
  const formRef = useRef(null);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  // Active form section tracker for clean multi-section progression
  const [activeStep, setActiveStep] = useState(1);

  const scrollToApply = () => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errorMsg) setErrorMsg('');
  };

  const validateStep = (step) => {
    if (step === 1) {
      if (!formData.fullName.trim()) return 'Please enter your full name.';
      if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        return 'Please provide a valid email address.';
      }
      if (!formData.phone.trim() || formData.phone.replace(/[^0-9]/g, '').length < 10) {
        return 'Please enter a valid 10-digit phone/WhatsApp number.';
      }
      if (!formData.city.trim()) return 'Please specify your current city.';
    }

    if (step === 2) {
      if (!formData.collegeName.trim()) return 'Please enter your college or university name.';
      if (!formData.collegeLocation.trim()) return 'Please enter your college location/city.';
      if (!formData.branch.trim()) return 'Please enter your branch/engineering department.';
      if (!formData.academicYear) return 'Please choose your current academic year.';
    }

    if (step === 3) {
      if (!formData.iotKnowledgeLevel) return 'Please specify your IoT knowledge level.';
      if (!formData.interestIotRobotics) return 'Please select your interest in IoT & Robotics.';
      if (!formData.workedOnProjects) return 'Please specify if you worked on any projects.';
    }

    if (step === 4) {
      if (!formData.networkReach) return 'Please select your estimated student reach.';
      if (!formData.hasActiveNetwork) return 'Please answer if you have an active network.';
    }

    return null;
  };

  const handleNextStep = (targetStep) => {
    const err = validateStep(activeStep);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg('');
    setActiveStep(targetStep);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Comprehensive client-side validation
    for (let s = 1; s <= 4; s++) {
      const err = validateStep(s);
      if (err) {
        setActiveStep(s);
        setErrorMsg(err);
        return;
      }
    }

    if (!formData.whyAmbassador.trim()) {
      setActiveStep(5);
      setErrorMsg('Please tell us why you want to become a UpVolt Campus Ambassador.');
      return;
    }
    if (!formData.howPromote.trim()) {
      setActiveStep(5);
      setErrorMsg('Please explain how you plan to promote UpVolt in your college.');
      return;
    }
    if (!formData.agreedToTerms) {
      setActiveStep(5);
      setErrorMsg('Please confirm information accuracy and agree to terms.');
      return;
    }

    setLoading(true);

    try {
      const res = await submitAmbassadorApplication(formData);
      setSuccessData({
        applicationId: res.applicationId,
        fullName: formData.fullName,
        college: formData.collegeName,
        email: formData.email
      });

      // Launch celebratory confetti
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore if confetti blocked
      }

      setFormData(INITIAL_FORM_STATE);
      setActiveStep(1);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit application. Please check your network and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyId = () => {
    if (successData?.applicationId) {
      navigator.clipboard.writeText(successData.applicationId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2500);
    }
  };

  return (
    <div className="cc-page cc-careers-page">
      <SEO
        title="Careers & Campus Ambassador Program | upVolt"
        description="Join UpVolt as a College Campus Ambassador or explore engineering student internships. Build your college community, lead IoT innovation, and earn certificates & rewards."
        keywords="UpVolt campus ambassador, student recruitment, IoT ambassador, college tech lead, robotics internships, electronics startups India, student leadership"
      />

      {/* 1. HERO SECTION */}
      <section className="cc-careers-hero">
        <div className="container cc-careers-hero__container">
          <div className="cc-careers-hero__content">
            <div className="cc-careers-badge">
              <Sparkles size={14} className="cc-badge-sparkle" />
              <span>UpVolt College Ambassador Program 2026-27</span>
            </div>

            <h1 className="cc-careers-hero__title">
              Become a Campus Ambassador at <span className="gradient-text-blue">UpVolt</span>
            </h1>

            <p className="cc-careers-hero__subheading">
              Represent innovation. Build your community. Shape the future of IoT and Robotics.
            </p>

            <p className="cc-careers-hero__desc">
              Join UpVolt's Campus Ambassador Program and become the bridge between your college community and the world of emerging technologies. Empower your peers with verified hardware, hands-on workshops, and direct guidance.
            </p>

            <div className="cc-careers-hero__ctas">
              <Button
                variant="primary"
                size="lg"
                icon={<Rocket size={18} />}
                onClick={scrollToApply}
                className="cc-hero-apply-btn"
              >
                Apply as Campus Ambassador
              </Button>

              <button
                type="button"
                className="cc-btn cc-btn--outline cc-hero-benefits-btn"
                onClick={() => scrollToSection('benefits')}
              >
                <span>Explore Benefits</span>
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Quick Highlights Strip */}
            <div className="cc-careers-highlights">
              <div className="cc-highlight-item">
                <div className="cc-highlight-icon cc-highlight-icon--blue">
                  <Award size={18} />
                </div>
                <div>
                  <strong>Student Leadership</strong>
                  <span>Head your campus chapter</span>
                </div>
              </div>

              <div className="cc-highlight-item">
                <div className="cc-highlight-icon cc-highlight-icon--purple">
                  <Network size={18} />
                </div>
                <div>
                  <strong>Networking</strong>
                  <span>Tech founders & makers</span>
                </div>
              </div>

              <div className="cc-highlight-item">
                <div className="cc-highlight-icon cc-highlight-icon--green">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <strong>Official Certificate</strong>
                  <span>Program completion letter</span>
                </div>
              </div>

              <div className="cc-highlight-item">
                <div className="cc-highlight-icon cc-highlight-icon--amber">
                  <Gift size={18} />
                </div>
                <div>
                  <strong>Exclusive Goodies</strong>
                  <span>Swag, kits & recognition</span>
                </div>
              </div>
            </div>
          </div>

          <div className="cc-careers-hero__visual">
            <div className="cc-hero-image-wrapper glass-panel">
              <img
                src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80"
                alt="College engineering students building robotics and IoT hardware"
                className="cc-hero-img"
                loading="eager"
                onError={(e) => {
                  e.target.src = '/images/realistic/iot_robotics_kit.jpg';
                }}
              />
              <div className="cc-hero-image-overlay">
                <div className="cc-hero-floating-stat cc-hero-floating-stat--left glass-panel">
                  <Cpu size={16} className="cc-float-icon" />
                  <div>
                    <span className="cc-float-label">Focus Area</span>
                    <strong>IoT, Robotics &amp; AI Hardware</strong>
                  </div>
                </div>

                <div className="cc-hero-floating-stat cc-hero-floating-stat--right glass-panel">
                  <GraduationCap size={16} className="cc-float-icon cc-float-icon--green" />
                  <div>
                    <span className="cc-float-label">Eligibility</span>
                    <strong>All Years &amp; Branches</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY BECOME AN AMBASSADOR (BENEFITS) */}
      <section id="benefits" className="cc-careers-section cc-benefits-section">
        <div className="container">
          <div className="cc-section-header">
            <span className="cc-section-tag">ADVANTAGES &amp; PERKS</span>
            <h2 className="cc-section-title">Why Become an UpVolt Campus Ambassador?</h2>
            <p className="cc-section-subtitle">
              Gain real startup experience, expand your technical pedigree, and unlock rewards designed to kickstart your engineering career.
            </p>
          </div>

          <div className="cc-benefits-grid">
            {/* Benefit 1 */}
            <div className="cc-benefit-card glass-panel">
              <div className="cc-benefit-icon-box cc-benefit-icon-box--blue">
                <Award size={24} />
              </div>
              <h3 className="cc-benefit-title">Official Ambassador Certificate</h3>
              <p className="cc-benefit-desc">
                Receive an official UpVolt College Ambassador Certificate and letter of appreciation after successfully completing the program requirements to showcase on your LinkedIn and resume.
              </p>
            </div>

            {/* Benefit 2 */}
            <div className="cc-benefit-card glass-panel">
              <div className="cc-benefit-icon-box cc-benefit-icon-box--amber">
                <Gift size={24} />
              </div>
              <h3 className="cc-benefit-title">Exciting Goodies</h3>
              <p className="cc-benefit-desc">
                Get exclusive UpVolt merchandise, maker t-shirts, hardware vouchers, stickers and surprise kits based on your performance, engagement, and campus initiatives.
              </p>
            </div>

            {/* Benefit 3 */}
            <div className="cc-benefit-card glass-panel">
              <div className="cc-benefit-icon-box cc-benefit-icon-box--purple">
                <TrendingUp size={24} />
              </div>
              <h3 className="cc-benefit-title">Leadership Experience</h3>
              <p className="cc-benefit-desc">
                Develop real-world leadership, team management, public speaking, event organization and tech evangelism skills by steering innovation drives in your college.
              </p>
            </div>

            {/* Benefit 4 */}
            <div className="cc-benefit-card glass-panel">
              <div className="cc-benefit-icon-box cc-benefit-icon-box--emerald">
                <Users size={24} />
              </div>
              <h3 className="cc-benefit-title">Networking Opportunities</h3>
              <p className="cc-benefit-desc">
                Connect with passionate student leaders across top universities, IoT practitioners, startup founders, and senior hardware engineers in the UpVolt network.
              </p>
            </div>

            {/* Benefit 5 */}
            <div className="cc-benefit-card glass-panel">
              <div className="cc-benefit-icon-box cc-benefit-icon-box--cyan">
                <Briefcase size={24} />
              </div>
              <h3 className="cc-benefit-title">Internship Opportunities</h3>
              <p className="cc-benefit-desc">
                Get opportunities to explore future internships and work directly with the core UpVolt product, engineering and community teams based on your dedication and program eligibility.
              </p>
            </div>

            {/* Benefit 6 */}
            <div className="cc-benefit-card glass-panel">
              <div className="cc-benefit-icon-box cc-benefit-icon-box--pink">
                <Star size={24} />
              </div>
              <h3 className="cc-benefit-title">Recognition &amp; Rewards</h3>
              <p className="cc-benefit-desc">
                Get featured across UpVolt's official social media platforms, student newsletter, and website as an outstanding student innovator driving grassroots change.
              </p>
            </div>

            {/* Benefit 7 */}
            <div className="cc-benefit-card glass-panel cc-benefit-card--featured">
              <div className="cc-benefit-icon-box cc-benefit-icon-box--indigo">
                <Cpu size={24} />
              </div>
              <h3 className="cc-benefit-title">Exclusive Workshops</h3>
              <p className="cc-benefit-desc">
                Gain complimentary access to premium masterclasses on ESP32, Robotics kinematics, PCB prototyping, IoT cloud dashboards, and emerging hardware stacks.
              </p>
            </div>
          </div>

          <div className="cc-benefits-disclaimer">
            <AlertCircle size={15} />
            <span>
              <strong>Note:</strong> UpVolt does not promise guaranteed internships, gifts or cash rewards. Program benefits, goodies and future roles depend on active participation, milestones, and program eligibility.
            </span>
          </div>
        </div>
      </section>

      {/* 3. YOUR ROLE. YOUR IMPACT. (RESPONSIBILITIES) */}
      <section id="responsibilities" className="cc-careers-section cc-responsibilities-section">
        <div className="container">
          <div className="cc-section-header">
            <span className="cc-section-tag">WHAT YOU WILL DO</span>
            <h2 className="cc-section-title">Your Role. Your Impact.</h2>
            <p className="cc-section-subtitle">
              As the ambassador of your college, you act as the catalyst for hands-on makers and tech enthusiasts.
            </p>
          </div>

          <div className="cc-responsibilities-grid">
            <div className="cc-role-card glass-panel">
              <div className="cc-role-number">01</div>
              <div className="cc-role-icon">
                <Megaphone size={20} />
              </div>
              <h4>Campus Evangelism</h4>
              <p>Promote UpVolt hardware components, learning kits, and project guidance initiatives across your student batches.</p>
            </div>

            <div className="cc-role-card glass-panel">
              <div className="cc-role-number">02</div>
              <div className="cc-role-icon">
                <Users size={20} />
              </div>
              <h4>Community Building</h4>
              <p>Connect with peers interested in IoT, robotics, electronics, and embedded systems to build an active maker culture.</p>
            </div>

            <div className="cc-role-card glass-panel">
              <div className="cc-role-number">03</div>
              <div className="cc-role-icon">
                <Share2 size={20} />
              </div>
              <h4>Opportunity Sharing</h4>
              <p>Broadcast student hackathons, component discounts, mentor sessions, and hardware guides to college WhatsApp groups.</p>
            </div>

            <div className="cc-role-card glass-panel">
              <div className="cc-role-number">04</div>
              <div className="cc-role-icon">
                <Calendar size={20} />
              </div>
              <h4>Event Organization</h4>
              <p>Help coordinate and organize campus workshops, hardware bootcamps, and project display showcases with UpVolt support.</p>
            </div>

            <div className="cc-role-card glass-panel">
              <div className="cc-role-number">05</div>
              <div className="cc-role-icon">
                <Rocket size={20} />
              </div>
              <h4>Hands-On Innovation</h4>
              <p>Encourage college peers to shift from purely theoretical coding to physical computing, sensors, and practical IoT builds.</p>
            </div>

            <div className="cc-role-card glass-panel">
              <div className="cc-role-number">06</div>
              <div className="cc-role-icon">
                <MessageSquare size={20} />
              </div>
              <h4>Direct Feedback Loop</h4>
              <p>Share grassroots feedback, student hardware requirements, and component ideas directly with UpVolt founders.</p>
            </div>

            <div className="cc-role-card glass-panel">
              <div className="cc-role-number">07</div>
              <div className="cc-role-icon">
                <Compass size={20} />
              </div>
              <h4>Project Assistance</h4>
              <p>Guide junior students towards verified component guides and quick mentorship for their final-year or semester projects.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHO CAN APPLY (ELIGIBILITY) & HOW IT WORKS */}
      <section id="eligibility" className="cc-careers-section cc-eligibility-section">
        <div className="container cc-dual-grid">
          {/* Left: Who Can Apply */}
          <div className="cc-dual-col">
            <span className="cc-section-tag">ELIGIBILITY</span>
            <h2 className="cc-dual-title">Who Can Apply?</h2>
            <p className="cc-dual-subtitle">
              We value curiosity, hunger to learn, and community enthusiasm over textbook credentials.
            </p>

            <ul className="cc-eligibility-list">
              <li>
                <div className="cc-check-icon"><CheckCircle2 size={18} /></div>
                <div>
                  <strong>Any Recognized College or University</strong>
                  <span>Enrolled as an undergraduate or postgraduate student in India.</span>
                </div>
              </li>
              <li>
                <div className="cc-check-icon"><CheckCircle2 size={18} /></div>
                <div>
                  <strong>All Academic Branches &amp; Years Welcome</strong>
                  <span>ECE, CSE, IT, Mechanical, Electrical, Mechatronics, or any passionate discipline (1st to 4th year).</span>
                </div>
              </li>
              <li>
                <div className="cc-check-icon"><CheckCircle2 size={18} /></div>
                <div>
                  <strong>Interest in Emerging Technologies</strong>
                  <span>Curiosity about IoT, robotics, electronics, automation or tech entrepreneurship.</span>
                </div>
              </li>
              <li>
                <div className="cc-check-icon"><CheckCircle2 size={18} /></div>
                <div>
                  <strong>Communication &amp; Networking Drive</strong>
                  <span>Willingness to talk to peers, answer project queries, and broadcast technical updates.</span>
                </div>
              </li>
              <li>
                <div className="cc-check-icon"><CheckCircle2 size={18} /></div>
                <div>
                  <strong>No Prior Ambassador Experience Required</strong>
                  <span>First-timers are warmly welcomed. We provide guidance, creatives, and mentorship.</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Right: How It Works */}
          <div className="cc-dual-col">
            <span className="cc-section-tag">SELECTION TIMELINE</span>
            <h2 className="cc-dual-title">How It Works</h2>
            <p className="cc-dual-subtitle">
              Simple, transparent 4-step onboarding to get you started as a campus leader.
            </p>

            <div className="cc-process-timeline">
              <div className="cc-process-step">
                <div className="cc-process-step__number">1</div>
                <div className="cc-process-step__content">
                  <h4>Register Online</h4>
                  <p>Complete the application form below with your college and technical interests (takes 3-5 mins).</p>
                </div>
              </div>

              <div className="cc-process-step">
                <div className="cc-process-step__number">2</div>
                <div className="cc-process-step__content">
                  <h4>Application Review</h4>
                  <p>The UpVolt community team reviews your profile, network reach, and enthusiasm for tech.</p>
                </div>
              </div>

              <div className="cc-process-step">
                <div className="cc-process-step__number">3</div>
                <div className="cc-process-step__content">
                  <h4>Selection &amp; Briefing</h4>
                  <p>Shortlisted candidates receive an official welcome email and onboarding invite with guidelines.</p>
                </div>
              </div>

              <div className="cc-process-step">
                <div className="cc-process-step__number">4</div>
                <div className="cc-process-step__content">
                  <h4>Start Your Journey</h4>
                  <p>Begin representing UpVolt, lead your college chapter, unlock goodies, and earn your certificate!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. REGISTRATION FORM SECTION */}
      <section ref={formRef} id="apply" className="cc-careers-section cc-form-section">
        <div className="container">
          <div className="cc-section-header">
            <span className="cc-section-tag">JOIN THE MOVEMENT</span>
            <h2 className="cc-section-title">Apply as Campus Ambassador</h2>
            <p className="cc-section-subtitle">
              Fill out the details below. Our team reviews applications on a rolling basis.
            </p>
          </div>

          <div className="cc-form-card glass-panel">
            {successData ? (
              /* Success Screen */
              <div className="cc-application-success">
                <div className="cc-success-badge-icon">
                  <CheckCircle2 size={48} />
                </div>
                <h3 className="cc-success-title">Application Submitted Successfully!</h3>
                <p className="cc-success-sub">
                  Thank you for applying to the UpVolt Campus Ambassador Program, <strong>{successData.fullName}</strong>.
                </p>
                <p className="cc-success-note">
                  Our team is reviewing applications for <strong>{successData.college}</strong>. We will contact you at <strong>{successData.email}</strong> once your application is shortlisted.
                </p>

                <div className="cc-success-id-box">
                  <span className="cc-success-id-label">Your Application ID:</span>
                  <div className="cc-success-id-row">
                    <span className="cc-success-id-val">{successData.applicationId}</span>
                    <button
                      type="button"
                      className="cc-copy-btn"
                      onClick={handleCopyId}
                      title="Copy Application ID"
                    >
                      {copiedId ? <Check size={16} /> : <Copy size={16} />}
                      <span>{copiedId ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div className="cc-success-actions">
                  <Button
                    variant="primary"
                    onClick={() => setSuccessData(null)}
                  >
                    Submit Another Application
                  </Button>
                  <Link to="/">
                    <Button variant="secondary">Back to UpVolt Home</Button>
                  </Link>
                </div>
              </div>
            ) : (
              /* Interactive Application Form */
              <form onSubmit={handleSubmit} className="cc-ambassador-form" noValidate>
                {/* Form Progress Bar / Section Tabs */}
                <div className="cc-form-stepper">
                  {[
                    { step: 1, label: 'Personal Details' },
                    { step: 2, label: 'College Info' },
                    { step: 3, label: 'Technical & IoT' },
                    { step: 4, label: 'Campus Network' },
                    { step: 5, label: 'Motivation' }
                  ].map((st) => (
                    <button
                      key={st.step}
                      type="button"
                      className={`cc-stepper-btn ${activeStep === st.step ? 'cc-stepper-btn--active' : ''} ${activeStep > st.step ? 'cc-stepper-btn--done' : ''}`}
                      onClick={() => handleNextStep(st.step)}
                    >
                      <span className="cc-step-num">{st.step}</span>
                      <span className="cc-step-text">{st.label}</span>
                    </button>
                  ))}
                </div>

                {errorMsg && (
                  <div className="cc-form-alert cc-form-alert--error" role="alert">
                    <AlertCircle size={18} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* SECTION 1: Personal Details */}
                {activeStep === 1 && (
                  <div className="cc-form-step-content">
                    <div className="cc-step-heading-row">
                      <div className="cc-step-badge">Step 1 of 5</div>
                      <h3>Personal Details</h3>
                    </div>

                    <div className="cc-form-grid">
                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Full Name <span className="cc-req">*</span>
                        </label>
                        <div className="cc-input-wrap">
                          <User size={16} className="cc-input-icon" />
                          <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="e.g. Aarav Sharma"
                            className="cc-form-input"
                            required
                          />
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Email Address <span className="cc-req">*</span>
                        </label>
                        <div className="cc-input-wrap">
                          <Mail size={16} className="cc-input-icon" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="e.g. aarav@gmail.com"
                            className="cc-form-input"
                            required
                          />
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Phone / WhatsApp Number <span className="cc-req">*</span>
                        </label>
                        <div className="cc-input-wrap">
                          <Phone size={16} className="cc-input-icon" />
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="10-digit mobile number"
                            className="cc-form-input"
                            required
                          />
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">Gender (Optional)</label>
                        <select
                          name="gender"
                          value={formData.gender}
                          onChange={handleChange}
                          className="cc-form-select"
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Non-Binary">Non-Binary</option>
                          <option value="Prefer not to say">Prefer not to say</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div className="cc-form-group cc-form-group--full">
                        <label className="cc-form-label">
                          City <span className="cc-req">*</span>
                        </label>
                        <div className="cc-input-wrap">
                          <MapPin size={16} className="cc-input-icon" />
                          <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            placeholder="e.g. New Delhi, Greater Noida, Bangalore"
                            className="cc-form-input"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="cc-step-actions">
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => handleNextStep(2)}
                      >
                        Next: College Details →
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION 2: College Details */}
                {activeStep === 2 && (
                  <div className="cc-form-step-content">
                    <div className="cc-step-heading-row">
                      <div className="cc-step-badge">Step 2 of 5</div>
                      <h3>College &amp; Academic Details</h3>
                    </div>

                    <div className="cc-form-grid">
                      <div className="cc-form-group cc-form-group--full">
                        <label className="cc-form-label">
                          College / University Name <span className="cc-req">*</span>
                        </label>
                        <div className="cc-input-wrap">
                          <Building size={16} className="cc-input-icon" />
                          <input
                            type="text"
                            name="collegeName"
                            value={formData.collegeName}
                            onChange={handleChange}
                            placeholder="e.g. Delhi Technological University (DTU)"
                            className="cc-form-input"
                            required
                          />
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          College Location / Campus <span className="cc-req">*</span>
                        </label>
                        <div className="cc-input-wrap">
                          <MapPin size={16} className="cc-input-icon" />
                          <input
                            type="text"
                            name="collegeLocation"
                            value={formData.collegeLocation}
                            onChange={handleChange}
                            placeholder="e.g. Rohini, Delhi"
                            className="cc-form-input"
                            required
                          />
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Branch / Department <span className="cc-req">*</span>
                        </label>
                        <div className="cc-input-wrap">
                          <GraduationCap size={16} className="cc-input-icon" />
                          <input
                            type="text"
                            name="branch"
                            value={formData.branch}
                            onChange={handleChange}
                            placeholder="e.g. Electronics & Communication, CSE, EEE"
                            className="cc-form-input"
                            required
                          />
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Current Academic Year <span className="cc-req">*</span>
                        </label>
                        <select
                          name="academicYear"
                          value={formData.academicYear}
                          onChange={handleChange}
                          className="cc-form-select"
                          required
                        >
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                          <option value="Other">Other (Diploma / PG)</option>
                        </select>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">College Roll Number (Optional)</label>
                        <input
                          type="text"
                          name="rollNumber"
                          value={formData.rollNumber}
                          onChange={handleChange}
                          placeholder="e.g. 2K23/EC/145"
                          className="cc-form-input"
                        />
                      </div>
                    </div>

                    <div className="cc-step-actions">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setActiveStep(1)}
                      >
                        ← Back
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => handleNextStep(3)}
                      >
                        Next: IoT &amp; Technical →
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION 3: Technical Background */}
                {activeStep === 3 && (
                  <div className="cc-form-step-content">
                    <div className="cc-step-heading-row">
                      <div className="cc-step-badge">Step 3 of 5</div>
                      <h3>IoT &amp; Technical Knowledge</h3>
                    </div>

                    <div className="cc-form-grid">
                      <div className="cc-form-group cc-form-group--full">
                        <label className="cc-form-label">
                          How much knowledge do you have about IoT? <span className="cc-req">*</span>
                        </label>
                        <select
                          name="iotKnowledgeLevel"
                          value={formData.iotKnowledgeLevel}
                          onChange={handleChange}
                          className="cc-form-select"
                          required
                        >
                          <option value="Beginner – No prior knowledge">Beginner – No prior knowledge</option>
                          <option value="Basic – I understand the fundamentals">Basic – I understand the fundamentals</option>
                          <option value="Intermediate – I have worked on basic IoT projects">Intermediate – I have worked on basic IoT projects</option>
                          <option value="Advanced – I have hands-on experience with IoT projects">Advanced – I have hands-on experience with IoT projects</option>
                        </select>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Are you interested in IoT and Robotics? <span className="cc-req">*</span>
                        </label>
                        <div className="cc-radio-group">
                          {['Yes', 'No', 'Maybe / Want to Explore'].map((opt) => (
                            <label key={opt} className={`cc-radio-pill ${formData.interestIotRobotics === opt ? 'cc-radio-pill--active' : ''}`}>
                              <input
                                type="radio"
                                name="interestIotRobotics"
                                value={opt}
                                checked={formData.interestIotRobotics === opt}
                                onChange={handleChange}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Have you worked on any IoT, Robotics or Electronics projects? <span className="cc-req">*</span>
                        </label>
                        <div className="cc-radio-group">
                          {['Yes', 'No'].map((opt) => (
                            <label key={opt} className={`cc-radio-pill ${formData.workedOnProjects === opt ? 'cc-radio-pill--active' : ''}`}>
                              <input
                                type="radio"
                                name="workedOnProjects"
                                value={opt}
                                checked={formData.workedOnProjects === opt}
                                onChange={handleChange}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {formData.workedOnProjects === 'Yes' && (
                        <div className="cc-form-group cc-form-group--full">
                          <label className="cc-form-label">
                            Briefly describe your projects (Optional)
                          </label>
                          <textarea
                            name="projectDescription"
                            value={formData.projectDescription}
                            onChange={handleChange}
                            rows={3}
                            placeholder="e.g. Built an ESP32 weather station, line follower robot using Arduino, or home automation relay system..."
                            className="cc-form-textarea"
                          />
                        </div>
                      )}
                    </div>

                    <div className="cc-step-actions">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setActiveStep(2)}
                      >
                        ← Back
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => handleNextStep(4)}
                      >
                        Next: Campus Network →
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION 4: College Community & Networking */}
                {activeStep === 4 && (
                  <div className="cc-form-step-content">
                    <div className="cc-step-heading-row">
                      <div className="cc-step-badge">Step 4 of 5</div>
                      <h3>College Community &amp; Networking</h3>
                    </div>

                    <div className="cc-form-grid">
                      <div className="cc-form-group cc-form-group--full">
                        <label className="cc-form-label">
                          Approximately how many students can you connect with in your college? <span className="cc-req">*</span>
                        </label>
                        <div className="cc-radio-group">
                          {['10–30', '30–50', '50–100', '100–200', '200+'].map((opt) => (
                            <label key={opt} className={`cc-radio-pill ${formData.networkReach === opt ? 'cc-radio-pill--active' : ''}`}>
                              <input
                                type="radio"
                                name="networkReach"
                                value={opt}
                                checked={formData.networkReach === opt}
                                onChange={handleChange}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Do you have an active student network in your college? <span className="cc-req">*</span>
                        </label>
                        <div className="cc-radio-group">
                          {['Yes', 'No'].map((opt) => (
                            <label key={opt} className={`cc-radio-pill ${formData.hasActiveNetwork === opt ? 'cc-radio-pill--active' : ''}`}>
                              <input
                                type="radio"
                                name="hasActiveNetwork"
                                value={opt}
                                checked={formData.hasActiveNetwork === opt}
                                onChange={handleChange}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Does your college have an IoT subject in its curriculum? <span className="cc-req">*</span>
                        </label>
                        <div className="cc-radio-group">
                          {['Yes', 'No', 'Not Sure'].map((opt) => (
                            <label key={opt} className={`cc-radio-pill ${formData.hasIotCurriculum === opt ? 'cc-radio-pill--active' : ''}`}>
                              <input
                                type="radio"
                                name="hasIotCurriculum"
                                value={opt}
                                checked={formData.hasIotCurriculum === opt}
                                onChange={handleChange}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Does your college have an IoT Club? <span className="cc-req">*</span>
                        </label>
                        <div className="cc-radio-group">
                          {['Yes', 'No', 'Planning to Start', 'Not Sure'].map((opt) => (
                            <label key={opt} className={`cc-radio-pill ${formData.hasIotClub === opt ? 'cc-radio-pill--active' : ''}`}>
                              <input
                                type="radio"
                                name="hasIotClub"
                                value={opt}
                                checked={formData.hasIotClub === opt}
                                onChange={handleChange}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Does your college have a Robotics Club? <span className="cc-req">*</span>
                        </label>
                        <div className="cc-radio-group">
                          {['Yes', 'No', 'Planning to Start', 'Not Sure'].map((opt) => (
                            <label key={opt} className={`cc-radio-pill ${formData.hasRoboticsClub === opt ? 'cc-radio-pill--active' : ''}`}>
                              <input
                                type="radio"
                                name="hasRoboticsClub"
                                value={opt}
                                checked={formData.hasRoboticsClub === opt}
                                onChange={handleChange}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">
                          Are you associated with any technical society or coding club? <span className="cc-req">*</span>
                        </label>
                        <div className="cc-radio-group">
                          {['Yes', 'No'].map((opt) => (
                            <label key={opt} className={`cc-radio-pill ${formData.associatedWithClub === opt ? 'cc-radio-pill--active' : ''}`}>
                              <input
                                type="radio"
                                name="associatedWithClub"
                                value={opt}
                                checked={formData.associatedWithClub === opt}
                                onChange={handleChange}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {formData.associatedWithClub === 'Yes' && (
                        <div className="cc-form-group">
                          <label className="cc-form-label">
                            Mention Society / Club Name (Optional)
                          </label>
                          <input
                            type="text"
                            name="clubName"
                            value={formData.clubName}
                            onChange={handleChange}
                            placeholder="e.g. IEEE, Robotics Society, GDSC"
                            className="cc-form-input"
                          />
                        </div>
                      )}
                    </div>

                    <div className="cc-step-actions">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setActiveStep(3)}
                      >
                        ← Back
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => handleNextStep(5)}
                      >
                        Next: Motivation &amp; Vision →
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION 5: Motivation & Additional Information */}
                {activeStep === 5 && (
                  <div className="cc-form-step-content">
                    <div className="cc-step-heading-row">
                      <div className="cc-step-badge">Step 5 of 5</div>
                      <h3>Motivation &amp; Final Details</h3>
                    </div>

                    <div className="cc-form-grid">
                      <div className="cc-form-group cc-form-group--full">
                        <label className="cc-form-label">
                          Why do you want to become a UpVolt Campus Ambassador? <span className="cc-req">*</span>
                        </label>
                        <textarea
                          name="whyAmbassador"
                          value={formData.whyAmbassador}
                          onChange={handleChange}
                          rows={4}
                          placeholder="Tell us what motivates you, your passion for electronics, community building, or what you hope to achieve..."
                          className="cc-form-textarea"
                          required
                        />
                      </div>

                      <div className="cc-form-group cc-form-group--full">
                        <label className="cc-form-label">
                          How would you promote UpVolt in your college? <span className="cc-req">*</span>
                        </label>
                        <textarea
                          name="howPromote"
                          value={formData.howPromote}
                          onChange={handleChange}
                          rows={4}
                          placeholder="e.g. Host workshops with lab seniors, share component links on department groups, connect maker clubs, organize hardware demo tables..."
                          className="cc-form-textarea"
                          required
                        />
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">LinkedIn Profile URL (Optional)</label>
                        <input
                          type="url"
                          name="linkedinUrl"
                          value={formData.linkedinUrl}
                          onChange={handleChange}
                          placeholder="https://linkedin.com/in/username"
                          className="cc-form-input"
                        />
                      </div>

                      <div className="cc-form-group">
                        <label className="cc-form-label">Instagram Profile URL (Optional)</label>
                        <input
                          type="text"
                          name="instagramUrl"
                          value={formData.instagramUrl}
                          onChange={handleChange}
                          placeholder="e.g. @your_handle or profile link"
                          className="cc-form-input"
                        />
                      </div>

                      <div className="cc-form-group cc-form-group--full">
                        <label className="cc-form-label">Any Additional Information (Optional)</label>
                        <textarea
                          name="additionalInfo"
                          value={formData.additionalInfo}
                          onChange={handleChange}
                          rows={2}
                          placeholder="Anything else you'd like the UpVolt selection committee to know..."
                          className="cc-form-textarea"
                        />
                      </div>

                      {/* Terms confirmation checkbox */}
                      <div className="cc-form-group cc-form-group--full cc-checkbox-group">
                        <label className="cc-checkbox-label">
                          <input
                            type="checkbox"
                            name="agreedToTerms"
                            checked={formData.agreedToTerms}
                            onChange={handleChange}
                            className="cc-checkbox-input"
                            required
                          />
                          <span className="cc-checkbox-text">
                            I confirm that the information provided above is accurate and agree to be contacted by the UpVolt team regarding this application. <span className="cc-req">*</span>
                          </span>
                        </label>
                      </div>
                    </div>

                    <div className="cc-step-actions">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setActiveStep(4)}
                      >
                        ← Back
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        disabled={loading}
                        className="cc-submit-app-btn"
                      >
                        {loading ? 'Submitting Application...' : 'Submit Application Now 🚀'}
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 6. INTERNSHIP OPPORTUNITIES SECTION (AT BOTTOM) */}
      <section id="internships" className="cc-careers-section cc-internship-section">
        <div className="container">
          <div className="cc-internship-card glass-panel">
            <div className="cc-internship-content">
              <span className="cc-section-tag">ENGINEERING &amp; COMMUNITY ROLES</span>
              <h2 className="cc-internship-title">Looking to Build Your Career with UpVolt?</h2>
              <p className="cc-internship-desc">
                Interested in working on real-world projects, exploring emerging technologies and gaining practical experience? Connect with the UpVolt team to explore internship opportunities across Embedded Systems, Hardware Quality Assurance, Technical Content, and Growth.
              </p>

              <div className="cc-internship-cta-row">
                <a
                  href="mailto:support.upvolt@gmail.com?subject=Internship%20Opportunity%20%E2%80%93%20Application"
                  className="cc-btn cc-btn--primary cc-internship-btn"
                >
                  <Mail size={18} />
                  <span>Apply for Internship</span>
                </a>

                <span className="cc-internship-email-note">
                  For internship-related queries and applications, contact us at{' '}
                  <a href="mailto:support.upvolt@gmail.com" className="cc-link-highlight">
                    support.upvolt@gmail.com
                  </a>
                </span>
              </div>
            </div>

            <div className="cc-internship-visual">
              <img
                src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80"
                alt="Students collaborating on hardware technology"
                className="cc-internship-img"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Careers;

import mongoose from 'mongoose';

const ambassadorApplicationSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true
    },
    // Personal Details
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      index: true
    },
    phone: {
      type: String,
      required: [true, 'Phone / WhatsApp number is required'],
      trim: true,
      index: true
    },
    gender: {
      type: String,
      default: '',
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },

    // College Details
    collegeName: {
      type: String,
      required: [true, 'College / University name is required'],
      trim: true,
      index: true
    },
    collegeLocation: {
      type: String,
      required: [true, 'College location is required'],
      trim: true
    },
    branch: {
      type: String,
      required: [true, 'Branch / Department is required'],
      trim: true
    },
    academicYear: {
      type: String,
      required: [true, 'Current academic year is required'],
      enum: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Other'],
      default: '1st Year'
    },
    rollNumber: {
      type: String,
      default: '',
      trim: true
    },

    // IoT & Technical Knowledge
    iotKnowledgeLevel: {
      type: String,
      required: [true, 'IoT knowledge level is required'],
      enum: [
        'Beginner – No prior knowledge',
        'Basic – I understand the fundamentals',
        'Intermediate – I have worked on basic IoT projects',
        'Advanced – I have hands-on experience with IoT projects'
      ]
    },
    interestIotRobotics: {
      type: String,
      required: [true, 'Interest in IoT and Robotics is required'],
      enum: ['Yes', 'No', 'Maybe / Want to Explore']
    },
    workedOnProjects: {
      type: String,
      required: [true, 'Project experience response is required'],
      enum: ['Yes', 'No']
    },
    projectDescription: {
      type: String,
      default: '',
      trim: true
    },

    // College Community & Networking
    networkReach: {
      type: String,
      required: [true, 'Network reach estimate is required'],
      enum: ['10–30', '30–50', '50–100', '100–200', '200+']
    },
    hasActiveNetwork: {
      type: String,
      required: [true, 'Active student network response is required'],
      enum: ['Yes', 'No']
    },
    hasIotCurriculum: {
      type: String,
      required: [true, 'IoT curriculum response is required'],
      enum: ['Yes', 'No', 'Not Sure']
    },
    hasIotClub: {
      type: String,
      required: [true, 'IoT Club status is required'],
      enum: ['Yes', 'No', 'Planning to Start', 'Not Sure']
    },
    hasRoboticsClub: {
      type: String,
      required: [true, 'Robotics Club status is required'],
      enum: ['Yes', 'No', 'Planning to Start', 'Not Sure']
    },
    associatedWithClub: {
      type: String,
      required: [true, 'Technical society association is required'],
      enum: ['Yes', 'No']
    },
    clubName: {
      type: String,
      default: '',
      trim: true
    },

    // Motivation & Additional Information
    whyAmbassador: {
      type: String,
      required: [true, 'Reason for becoming an ambassador is required'],
      trim: true
    },
    howPromote: {
      type: String,
      required: [true, 'Promotion strategy description is required'],
      trim: true
    },
    linkedinUrl: {
      type: String,
      default: '',
      trim: true
    },
    instagramUrl: {
      type: String,
      default: '',
      trim: true
    },
    additionalInfo: {
      type: String,
      default: '',
      trim: true
    },
    agreedToTerms: {
      type: Boolean,
      required: [true, 'Confirmation of accuracy and agreement is required'],
      default: false
    },

    // Status & Admin Management
    status: {
      type: String,
      enum: ['Pending', 'Shortlisted', 'Selected', 'Rejected'],
      default: 'Pending',
      index: true
    },
    adminNotes: {
      type: String,
      default: '',
      trim: true
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedByName: {
      type: String,
      default: ''
    },
    reviewedAt: {
      type: Date
    },
    ipAddress: {
      type: String,
      default: ''
    },
    userAgent: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

export const AmbassadorApplication = mongoose.model('AmbassadorApplication', ambassadorApplicationSchema);

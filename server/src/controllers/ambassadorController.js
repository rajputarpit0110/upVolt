import ExcelJS from 'exceljs';
import { AmbassadorApplication } from '../models/AmbassadorApplication.js';
import { AuditLog } from '../models/AuditLog.js';

// Helper to generate a unique readable application ID
const generateApplicationId = () => {
  const timePart = Date.now().toString(36).toUpperCase().slice(-5);
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `UV-AMB-${timePart}-${randomPart}`;
};

// 1. Submit Application (Public)
export const submitApplication = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      gender,
      city,
      collegeName,
      collegeLocation,
      branch,
      academicYear,
      rollNumber,
      iotKnowledgeLevel,
      interestIotRobotics,
      workedOnProjects,
      projectDescription,
      networkReach,
      hasActiveNetwork,
      hasIotCurriculum,
      hasIotClub,
      hasRoboticsClub,
      associatedWithClub,
      clubName,
      whyAmbassador,
      howPromote,
      linkedinUrl,
      instagramUrl,
      additionalInfo,
      agreedToTerms
    } = req.body;

    // Validate Required Fields
    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (!phone || !phone.trim()) {
      return res.status(400).json({ success: false, message: 'Phone / WhatsApp number is required.' });
    }
    const cleanPhone = phone.replace(/[^0-9+]/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
    }

    if (!city || !city.trim()) {
      return res.status(400).json({ success: false, message: 'City is required.' });
    }
    if (!collegeName || !collegeName.trim()) {
      return res.status(400).json({ success: false, message: 'College / University name is required.' });
    }
    if (!collegeLocation || !collegeLocation.trim()) {
      return res.status(400).json({ success: false, message: 'College location is required.' });
    }
    if (!branch || !branch.trim()) {
      return res.status(400).json({ success: false, message: 'Branch / Department is required.' });
    }
    if (!academicYear) {
      return res.status(400).json({ success: false, message: 'Current academic year is required.' });
    }
    if (!iotKnowledgeLevel) {
      return res.status(400).json({ success: false, message: 'Please select your IoT knowledge level.' });
    }
    if (!interestIotRobotics) {
      return res.status(400).json({ success: false, message: 'Please answer your interest in IoT & Robotics.' });
    }
    if (!workedOnProjects) {
      return res.status(400).json({ success: false, message: 'Please specify if you have worked on electronics/IoT projects.' });
    }
    if (!networkReach) {
      return res.status(400).json({ success: false, message: 'Please select your approximate student network reach.' });
    }
    if (!hasActiveNetwork) {
      return res.status(400).json({ success: false, message: 'Please specify if you have an active student network.' });
    }
    if (!hasIotCurriculum) {
      return res.status(400).json({ success: false, message: 'Please answer whether IoT is in your college curriculum.' });
    }
    if (!hasIotClub) {
      return res.status(400).json({ success: false, message: 'Please answer if your college has an IoT Club.' });
    }
    if (!hasRoboticsClub) {
      return res.status(400).json({ success: false, message: 'Please answer if your college has a Robotics Club.' });
    }
    if (!associatedWithClub) {
      return res.status(400).json({ success: false, message: 'Please specify if you are associated with any technical club/society.' });
    }
    if (!whyAmbassador || !whyAmbassador.trim()) {
      return res.status(400).json({ success: false, message: 'Please explain why you want to become a UpVolt Campus Ambassador.' });
    }
    if (!howPromote || !howPromote.trim()) {
      return res.status(400).json({ success: false, message: 'Please describe how you plan to promote UpVolt in your campus.' });
    }
    if (!agreedToTerms) {
      return res.status(400).json({ success: false, message: 'You must confirm information accuracy and agree to terms.' });
    }

    // Duplicate submission protection (Check by email or phone)
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await AmbassadorApplication.findOne({
      $or: [
        { email: normalizedEmail },
        { phone: phone.trim() }
      ]
    }).lean();

    if (existing) {
      if (existing.status !== 'Rejected') {
        return res.status(400).json({
          success: false,
          isDuplicate: true,
          applicationId: existing.applicationId,
          message: `An application with this email or phone number is already under review (Application ID: ${existing.applicationId}). Our team will reach out to you shortly!`
        });
      }
    }

    // Generate unique ID
    let appId = generateApplicationId();
    let collisionCheck = await AmbassadorApplication.findOne({ applicationId: appId });
    while (collisionCheck) {
      appId = generateApplicationId();
      collisionCheck = await AmbassadorApplication.findOne({ applicationId: appId });
    }

    // Capture Client IP & Agent
    const ipAddress = req.socket?.remoteAddress || req.headers?.['x-forwarded-for'] || '';
    const userAgent = req.headers?.['user-agent'] || '';

    const newApplication = await AmbassadorApplication.create({
      applicationId: appId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      gender: gender ? gender.trim() : '',
      city: city.trim(),
      collegeName: collegeName.trim(),
      collegeLocation: collegeLocation.trim(),
      branch: branch.trim(),
      academicYear,
      rollNumber: rollNumber ? rollNumber.trim() : '',
      iotKnowledgeLevel,
      interestIotRobotics,
      workedOnProjects,
      projectDescription: projectDescription ? projectDescription.trim() : '',
      networkReach,
      hasActiveNetwork,
      hasIotCurriculum,
      hasIotClub,
      hasRoboticsClub,
      associatedWithClub,
      clubName: clubName ? clubName.trim() : '',
      whyAmbassador: whyAmbassador.trim(),
      howPromote: howPromote.trim(),
      linkedinUrl: linkedinUrl ? linkedinUrl.trim() : '',
      instagramUrl: instagramUrl ? instagramUrl.trim() : '',
      additionalInfo: additionalInfo ? additionalInfo.trim() : '',
      agreedToTerms: Boolean(agreedToTerms),
      status: 'Pending',
      ipAddress,
      userAgent
    });

    return res.status(201).json({
      success: true,
      message: 'Application Submitted Successfully! Thank you for applying to the UpVolt Campus Ambassador Program.',
      applicationId: newApplication.applicationId
    });
  } catch (err) {
    console.error('Error submitting ambassador application:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to submit application. Please check all fields and try again.'
    });
  }
};

// 2. Fetch Applications (Admin Only)
export const getApplications = async (req, res) => {
  try {
    const {
      search = '',
      status = '',
      academicYear = '',
      college = '',
      page = 1,
      limit = 50,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (academicYear && academicYear !== 'all') {
      query.academicYear = academicYear;
    }

    if (college) {
      query.collegeName = { $regex: college, $options: 'i' };
    }

    if (search && search.trim()) {
      const q = search.trim();
      query.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { collegeName: { $regex: q, $options: 'i' } },
        { applicationId: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } }
      ];
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit) || 50));
    const skipNum = (pageNum - 1) * limitNum;

    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [applications, totalCount] = await Promise.all([
      AmbassadorApplication.find(query)
        .sort(sortObj)
        .skip(skipNum)
        .limit(limitNum)
        .lean(),
      AmbassadorApplication.countDocuments(query)
    ]);

    return res.status(200).json({
      success: true,
      applications,
      totalCount,
      totalPages: Math.ceil(totalCount / limitNum),
      currentPage: pageNum,
      limit: limitNum
    });
  } catch (err) {
    console.error('Error fetching ambassador applications:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to load ambassador applications.'
    });
  }
};

// 3. Ambassador Applications Stats (Admin Only)
export const getAmbassadorStats = async (req, res) => {
  try {
    const [total, pending, shortlisted, selected, rejected] = await Promise.all([
      AmbassadorApplication.countDocuments(),
      AmbassadorApplication.countDocuments({ status: 'Pending' }),
      AmbassadorApplication.countDocuments({ status: 'Shortlisted' }),
      AmbassadorApplication.countDocuments({ status: 'Selected' }),
      AmbassadorApplication.countDocuments({ status: 'Rejected' })
    ]);

    // Top 5 colleges with most applicants
    const topColleges = await AmbassadorApplication.aggregate([
      { $group: { _id: '$collegeName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Count by academic year
    const yearBreakdown = await AmbassadorApplication.aggregate([
      { $group: { _id: '$academicYear', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        total,
        pending,
        shortlisted,
        selected,
        rejected,
        topColleges,
        yearBreakdown
      }
    });
  } catch (err) {
    console.error('Error fetching ambassador stats:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to calculate stats.'
    });
  }
};

// 4. Fetch Single Application By ID (Admin Only)
export const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await AmbassadorApplication.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { applicationId: id }]
    }).lean();

    if (!application) {
      return res.status(400).json({ success: false, message: 'Application not found.' });
    }

    return res.status(200).json({
      success: true,
      application
    });
  } catch (err) {
    console.error('Error fetching application by id:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to load application details.'
    });
  }
};

// 5. Update Application Status & Admin Notes (Admin Only)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const validStatuses = ['Pending', 'Shortlisted', 'Selected', 'Rejected'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const application = await AmbassadorApplication.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { applicationId: id }]
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const previousStatus = application.status;
    if (status) application.status = status;
    if (adminNotes !== undefined) application.adminNotes = adminNotes;

    application.reviewedBy = req.user?._id;
    application.reviewedByName = req.user?.name || req.user?.email || 'Admin';
    application.reviewedAt = new Date();

    await application.save();

    // Log Activity Audit Log
    try {
      await AuditLog.create({
        adminId: req.user?._id,
        adminEmail: req.user?.email || 'admin@upvolt.site',
        action: 'UPDATE_AMBASSADOR_STATUS',
        details: `Ambassador application #${application.applicationId} status updated from "${previousStatus}" to "${application.status}". Candidate: ${application.fullName}`
      });
    } catch (auditErr) {
      console.warn('Failed to record audit log for ambassador status:', auditErr);
    }

    return res.status(200).json({
      success: true,
      message: `Application #${application.applicationId} status updated to ${application.status}.`,
      application
    });
  } catch (err) {
    console.error('Error updating ambassador application status:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to update application status.'
    });
  }
};

// Column definitions for Excel & CSV export
const EXPORT_COLUMNS = [
  { header: 'Application ID', key: 'applicationId', width: 22 },
  { header: 'Submission Date', key: 'submissionDate', width: 20 },
  { header: 'Status', key: 'status', width: 14 },
  { header: 'Full Name', key: 'fullName', width: 24 },
  { header: 'Email Address', key: 'email', width: 28 },
  { header: 'Phone / WhatsApp', key: 'phone', width: 18 },
  { header: 'Gender', key: 'gender', width: 14 },
  { header: 'City', key: 'city', width: 18 },
  { header: 'College / University', key: 'collegeName', width: 34 },
  { header: 'College Location', key: 'collegeLocation', width: 22 },
  { header: 'Branch / Dept', key: 'branch', width: 22 },
  { header: 'Academic Year', key: 'academicYear', width: 16 },
  { header: 'Roll Number', key: 'rollNumber', width: 16 },
  { header: 'IoT Knowledge Level', key: 'iotKnowledgeLevel', width: 32 },
  { header: 'Interested in IoT/Robotics', key: 'interestIotRobotics', width: 24 },
  { header: 'Worked on Projects', key: 'workedOnProjects', width: 18 },
  { header: 'Projects Description', key: 'projectDescription', width: 40 },
  { header: 'Network Reach (Students)', key: 'networkReach', width: 22 },
  { header: 'Active Student Network', key: 'hasActiveNetwork', width: 20 },
  { header: 'IoT Curriculum in College', key: 'hasIotCurriculum', width: 22 },
  { header: 'IoT Club in College', key: 'hasIotClub', width: 20 },
  { header: 'Robotics Club in College', key: 'hasRoboticsClub', width: 22 },
  { header: 'Technical Society Member', key: 'associatedWithClub', width: 24 },
  { header: 'Society / Club Name', key: 'clubName', width: 26 },
  { header: 'Why Become Ambassador', key: 'whyAmbassador', width: 50 },
  { header: 'How Will Promote UpVolt', key: 'howPromote', width: 50 },
  { header: 'LinkedIn URL', key: 'linkedinUrl', width: 30 },
  { header: 'Instagram URL', key: 'instagramUrl', width: 26 },
  { header: 'Additional Information', key: 'additionalInfo', width: 35 },
  { header: 'Agreed to Terms', key: 'agreedToTerms', width: 16 },
  { header: 'Admin Notes', key: 'adminNotes', width: 30 },
  { header: 'Reviewed By', key: 'reviewedByName', width: 20 },
  { header: 'Reviewed At', key: 'reviewedAt', width: 20 }
];

// Helper to format date in readable IST
const formatDateReadable = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 6. Export Applications (.xlsx / .csv) (Admin Only)
export const exportApplications = async (req, res) => {
  try {
    const { format = 'xlsx', status = '', academicYear = '', search = '' } = req.query;

    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    if (academicYear && academicYear !== 'all') {
      query.academicYear = academicYear;
    }
    if (search && search.trim()) {
      const q = search.trim();
      query.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { collegeName: { $regex: q, $options: 'i' } },
        { applicationId: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } }
      ];
    }

    // Fetch all matching applications (sorted by creation date descending)
    const applications = await AmbassadorApplication.find(query).sort({ createdAt: -1 }).lean();

    const dateSlug = new Date().toISOString().slice(0, 10);

    // Map each application to a clean row object
    const rows = applications.map((app) => ({
      applicationId: app.applicationId || '',
      submissionDate: formatDateReadable(app.createdAt),
      status: app.status || 'Pending',
      fullName: app.fullName || '',
      email: app.email || '',
      phone: app.phone || '',
      gender: app.gender || '',
      city: app.city || '',
      collegeName: app.collegeName || '',
      collegeLocation: app.collegeLocation || '',
      branch: app.branch || '',
      academicYear: app.academicYear || '',
      rollNumber: app.rollNumber || '',
      iotKnowledgeLevel: app.iotKnowledgeLevel || '',
      interestIotRobotics: app.interestIotRobotics || '',
      workedOnProjects: app.workedOnProjects || '',
      projectDescription: app.projectDescription || '',
      networkReach: app.networkReach || '',
      hasActiveNetwork: app.hasActiveNetwork || '',
      hasIotCurriculum: app.hasIotCurriculum || '',
      hasIotClub: app.hasIotClub || '',
      hasRoboticsClub: app.hasRoboticsClub || '',
      associatedWithClub: app.associatedWithClub || '',
      clubName: app.clubName || '',
      whyAmbassador: app.whyAmbassador || '',
      howPromote: app.howPromote || '',
      linkedinUrl: app.linkedinUrl || '',
      instagramUrl: app.instagramUrl || '',
      additionalInfo: app.additionalInfo || '',
      agreedToTerms: app.agreedToTerms ? 'Yes' : 'No',
      adminNotes: app.adminNotes || '',
      reviewedByName: app.reviewedByName || '',
      reviewedAt: formatDateReadable(app.reviewedAt)
    }));

    if (format === 'csv') {
      // Generate CSV with UTF-8 BOM
      const headers = EXPORT_COLUMNS.map((col) => `"${col.header.replace(/"/g, '""')}"`).join(',');
      const csvLines = rows.map((row) =>
        EXPORT_COLUMNS.map((col) => {
          const val = row[col.key] !== undefined && row[col.key] !== null ? String(row[col.key]) : '';
          return `"${val.replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
        }).join(',')
      );

      const csvContent = '\uFEFF' + [headers, ...csvLines].join('\r\n');
      const filename = `UpVolt_Campus_Ambassadors_${dateSlug}.csv`;

      return new Response(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}"`
        }
      });
    }

    // Default: Generate Excel (.xlsx) with ExcelJS
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'UpVolt Admin Portal';
    workbook.lastModifiedBy = req.user?.email || 'UpVolt Admin';
    workbook.created = new Date();
    workbook.modified = new Date();

    const sheet = workbook.addWorksheet('Ambassadors', {
      views: [{ state: 'frozen', xSplit: 0, ySplit: 1, activeCell: 'A2' }],
      properties: { tabColor: { argb: '00A3FF' } }
    });

    // Assign columns
    sheet.columns = EXPORT_COLUMNS.map((c) => ({
      header: c.header,
      key: c.key,
      width: c.width
    }));

    // Style Header Row
    const headerRow = sheet.getRow(1);
    headerRow.height = 32;
    headerRow.font = {
      name: 'Calibri',
      size: 11,
      bold: true,
      color: { argb: 'FFFFFFFF' }
    };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0F172A' } // Deep Slate / Navy
    };
    headerRow.alignment = {
      vertical: 'middle',
      horizontal: 'center',
      wrapText: false
    };

    // Add all rows
    rows.forEach((rowData) => {
      const row = sheet.addRow(rowData);
      row.height = 24;
      row.alignment = { vertical: 'middle', horizontal: 'left', wrapText: false };

      // Light cell border
      row.eachCell((cell, colNumber) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
        };

        // Status highlight
        if (colNumber === 3) {
          const val = cell.value;
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
          cell.font = { bold: true };
          if (val === 'Selected') {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } };
            cell.font = { color: { argb: 'FF15803D' }, bold: true };
          } else if (val === 'Shortlisted') {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDBEAFE' } };
            cell.font = { color: { argb: 'FF1D4ED8' }, bold: true };
          } else if (val === 'Rejected') {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
            cell.font = { color: { argb: 'FFB91C1C' }, bold: true };
          } else {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
            cell.font = { color: { argb: 'FFB45309' }, bold: true };
          }
        }
      });
    });

    // Enable AutoFilter on header row
    const lastColIndex = EXPORT_COLUMNS.length;
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: rows.length + 1, column: lastColIndex }
    };

    const buffer = await workbook.xlsx.writeBuffer();
    const filename = `UpVolt_Campus_Ambassadors_${dateSlug}.xlsx`;

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    });
  } catch (err) {
    console.error('Error exporting ambassador applications:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to export applications.'
    });
  }
};

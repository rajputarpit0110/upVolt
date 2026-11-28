import React, { useState, useEffect, useCallback } from 'react';
import {
  fetchAmbassadorApplications,
  fetchAmbassadorStats,
  updateAmbassadorStatus,
  downloadAmbassadorExport
} from '../../services/ambassadorService';
import {
  Search,
  Filter,
  Download,
  FileSpreadsheet,
  FileText,
  Eye,
  RefreshCw,
  CheckCircle2,
  Clock,
  UserCheck,
  XCircle,
  ExternalLink,
  MapPin,
  Building,
  GraduationCap,
  Mail,
  Phone,
  AlertCircle,
  X,
  Save,
  Check,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import './AmbassadorManagement.css';

export const AmbassadorManagement = ({ token, onActionNotice }) => {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    shortlisted: 0,
    selected: 0,
    rejected: 0
  });
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Detailed View Modal
  const [selectedApp, setSelectedApp] = useState(null);
  const [modalStatus, setModalStatus] = useState('Pending');
  const [modalNotes, setModalNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  // Export states
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);

  // Load stats
  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await fetchAmbassadorStats(token);
      setStats(data || { total: 0, pending: 0, shortlisted: 0, selected: 0, rejected: 0 });
    } catch (err) {
      console.debug('Failed to load ambassador stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }, [token]);

  // Load applications
  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAmbassadorApplications(
        {
          search,
          status: statusFilter,
          academicYear: yearFilter,
          page: currentPage,
          limit: 25,
          sortBy: 'createdAt',
          sortOrder: 'desc'
        },
        token
      );
      setApplications(res.applications || []);
      setTotalPages(res.totalPages || 1);
      setTotalCount(res.totalCount || 0);
    } catch (err) {
      if (onActionNotice) {
        onActionNotice({
          type: 'error',
          text: err.message || 'Failed to load ambassador applications.'
        });
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, yearFilter, currentPage, token, onActionNotice]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  // Open modal with selected application details
  const handleOpenDetailModal = (app) => {
    setSelectedApp(app);
    setModalStatus(app.status || 'Pending');
    setModalNotes(app.adminNotes || '');
  };

  // Close modal
  const handleCloseModal = () => {
    setSelectedApp(null);
  };

  // Save updated status & notes
  const handleSaveStatus = async () => {
    if (!selectedApp) return;
    setSavingStatus(true);
    try {
      const updated = await updateAmbassadorStatus(
        selectedApp._id || selectedApp.applicationId,
        {
          status: modalStatus,
          adminNotes: modalNotes
        },
        token
      );

      // Update in local state
      setApplications((prev) =>
        prev.map((a) => (a._id === updated._id ? { ...a, ...updated } : a))
      );
      setSelectedApp((prev) => (prev ? { ...prev, ...updated } : null));

      if (onActionNotice) {
        onActionNotice({
          type: 'success',
          text: `Application #${selectedApp.applicationId} status updated to "${modalStatus}".`
        });
      }

      // Refresh counters
      loadStats();
    } catch (err) {
      if (onActionNotice) {
        onActionNotice({
          type: 'error',
          text: err.message || 'Failed to update application status.'
        });
      }
    } finally {
      setSavingStatus(false);
    }
  };

  // Trigger Excel Export
  const handleExportExcel = async () => {
    setExportingExcel(true);
    try {
      await downloadAmbassadorExport('xlsx', { status: statusFilter, academicYear: yearFilter, search }, token);
      if (onActionNotice) {
        onActionNotice({
          type: 'success',
          text: 'Excel spreadsheet (.xlsx) downloaded successfully with all application fields!'
        });
      }
    } catch (err) {
      if (onActionNotice) {
        onActionNotice({
          type: 'error',
          text: err.message || 'Failed to download Excel export.'
        });
      }
    } finally {
      setExportingExcel(false);
    }
  };

  // Trigger CSV Export
  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      await downloadAmbassadorExport('csv', { status: statusFilter, academicYear: yearFilter, search }, token);
      if (onActionNotice) {
        onActionNotice({
          type: 'success',
          text: 'CSV file (.csv) downloaded successfully with UTF-8 encoding!'
        });
      }
    } catch (err) {
      if (onActionNotice) {
        onActionNotice({
          type: 'error',
          text: err.message || 'Failed to download CSV export.'
        });
      }
    } finally {
      setExportingCsv(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Selected':
        return 'cc-amb-status--selected';
      case 'Shortlisted':
        return 'cc-amb-status--shortlisted';
      case 'Rejected':
        return 'cc-amb-status--rejected';
      default:
        return 'cc-amb-status--pending';
    }
  };

  return (
    <div className="cc-ambassador-admin">
      {/* 1. Header with Export Actions */}
      <div className="cc-amb-header-row">
        <div>
          <h2 className="cc-amb-section-title">Campus Ambassador Applications</h2>
          <p className="cc-amb-section-desc">
            Manage student registrations, review candidate profiles, update application status, and export complete reports.
          </p>
        </div>

        <div className="cc-amb-export-btns">
          <button
            type="button"
            className="cc-amb-btn cc-amb-btn--excel"
            onClick={handleExportExcel}
            disabled={exportingExcel}
            title="Download full applications database in Microsoft Excel (.xlsx) format"
          >
            <FileSpreadsheet size={16} />
            <span>{exportingExcel ? 'Generating Excel...' : 'Download Excel (.xlsx)'}</span>
          </button>

          <button
            type="button"
            className="cc-amb-btn cc-amb-btn--csv"
            onClick={handleExportCsv}
            disabled={exportingCsv}
            title="Download full applications database in CSV (.csv) format"
          >
            <FileText size={16} />
            <span>{exportingCsv ? 'Generating CSV...' : 'Download CSV (.csv)'}</span>
          </button>

          <button
            type="button"
            className="cc-amb-btn cc-amb-btn--refresh"
            onClick={() => {
              loadStats();
              loadApplications();
            }}
            disabled={loading}
            title="Refresh application list"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* 2. Stats Overview Cards */}
      <div className="cc-amb-stats-grid">
        <div
          className={`glass-panel cc-amb-stat-card ${statusFilter === 'all' ? 'cc-amb-stat-card--active' : ''}`}
          onClick={() => {
            setStatusFilter('all');
            setCurrentPage(1);
          }}
        >
          <div className="cc-amb-stat-icon-wrap cc-amb-stat-icon--total">
            <Award size={20} />
          </div>
          <div className="cc-amb-stat-info">
            <span className="cc-amb-stat-label">Total Applications</span>
            <span className="cc-amb-stat-num">{stats.total}</span>
          </div>
        </div>

        <div
          className={`glass-panel cc-amb-stat-card ${statusFilter === 'Pending' ? 'cc-amb-stat-card--active' : ''}`}
          onClick={() => {
            setStatusFilter('Pending');
            setCurrentPage(1);
          }}
        >
          <div className="cc-amb-stat-icon-wrap cc-amb-stat-icon--pending">
            <Clock size={20} />
          </div>
          <div className="cc-amb-stat-info">
            <span className="cc-amb-stat-label">Pending Review</span>
            <span className="cc-amb-stat-num cc-amb-stat-num--pending">{stats.pending}</span>
          </div>
        </div>

        <div
          className={`glass-panel cc-amb-stat-card ${statusFilter === 'Shortlisted' ? 'cc-amb-stat-card--active' : ''}`}
          onClick={() => {
            setStatusFilter('Shortlisted');
            setCurrentPage(1);
          }}
        >
          <div className="cc-amb-stat-icon-wrap cc-amb-stat-icon--shortlisted">
            <UserCheck size={20} />
          </div>
          <div className="cc-amb-stat-info">
            <span className="cc-amb-stat-label">Shortlisted</span>
            <span className="cc-amb-stat-num cc-amb-stat-num--shortlisted">{stats.shortlisted}</span>
          </div>
        </div>

        <div
          className={`glass-panel cc-amb-stat-card ${statusFilter === 'Selected' ? 'cc-amb-stat-card--active' : ''}`}
          onClick={() => {
            setStatusFilter('Selected');
            setCurrentPage(1);
          }}
        >
          <div className="cc-amb-stat-icon-wrap cc-amb-stat-icon--selected">
            <CheckCircle2 size={20} />
          </div>
          <div className="cc-amb-stat-info">
            <span className="cc-amb-stat-label">Selected Leaders</span>
            <span className="cc-amb-stat-num cc-amb-stat-num--selected">{stats.selected}</span>
          </div>
        </div>

        <div
          className={`glass-panel cc-amb-stat-card ${statusFilter === 'Rejected' ? 'cc-amb-stat-card--active' : ''}`}
          onClick={() => {
            setStatusFilter('Rejected');
            setCurrentPage(1);
          }}
        >
          <div className="cc-amb-stat-icon-wrap cc-amb-stat-icon--rejected">
            <XCircle size={20} />
          </div>
          <div className="cc-amb-stat-info">
            <span className="cc-amb-stat-label">Rejected</span>
            <span className="cc-amb-stat-num cc-amb-stat-num--rejected">{stats.rejected}</span>
          </div>
        </div>
      </div>

      {/* 3. Search and Filter Bar */}
      <div className="glass-panel cc-amb-filter-bar">
        <div className="cc-amb-search-box">
          <Search size={16} className="cc-amb-search-icon" />
          <input
            type="text"
            placeholder="Search candidate by name, college, email, phone or Application ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="cc-amb-search-input"
          />
          {search && (
            <button
              type="button"
              className="cc-amb-clear-btn"
              onClick={() => {
                setSearch('');
                setCurrentPage(1);
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="cc-amb-select-filters">
          <div className="cc-amb-filter-select-wrap">
            <label>Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="cc-amb-select"
            >
              <option value="all">All Statuses ({stats.total})</option>
              <option value="Pending">Pending ({stats.pending})</option>
              <option value="Shortlisted">Shortlisted ({stats.shortlisted})</option>
              <option value="Selected">Selected ({stats.selected})</option>
              <option value="Rejected">Rejected ({stats.rejected})</option>
            </select>
          </div>

          <div className="cc-amb-filter-select-wrap">
            <label>Year:</label>
            <select
              value={yearFilter}
              onChange={(e) => {
                setYearFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="cc-amb-select"
            >
              <option value="all">All Academic Years</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Applications Table */}
      <div className="glass-panel cc-amb-table-card">
        {loading ? (
          <div className="cc-amb-loading">
            <div className="animate-spin cc-amb-spinner" />
            <p>Loading ambassador applications from database...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="cc-amb-empty">
            <AlertCircle size={40} className="cc-amb-empty-icon" />
            <h3>No applications found</h3>
            <p>
              {search || statusFilter !== 'all' || yearFilter !== 'all'
                ? 'Try adjusting your search criteria or clear active filters.'
                : 'No student has applied for the Campus Ambassador Program yet.'}
            </p>
          </div>
        ) : (
          <>
            <div className="cc-amb-table-wrapper">
              <table className="cc-amb-table">
                <thead>
                  <tr>
                    <th>App ID &amp; Date</th>
                    <th>Candidate</th>
                    <th>College &amp; Branch</th>
                    <th>Year</th>
                    <th>IoT Knowledge</th>
                    <th>Network Reach</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id || app.applicationId}>
                      {/* ID & Date */}
                      <td>
                        <span className="cc-amb-id-badge">{app.applicationId}</span>
                        <span className="cc-amb-date">
                          {new Date(app.createdAt).toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </td>

                      {/* Candidate */}
                      <td>
                        <div className="cc-amb-candidate-cell">
                          <strong>{app.fullName}</strong>
                          <span className="cc-amb-contact-sub">{app.email}</span>
                          <span className="cc-amb-contact-sub">{app.phone}</span>
                        </div>
                      </td>

                      {/* College */}
                      <td>
                        <div className="cc-amb-college-cell">
                          <span className="cc-amb-college-name">{app.collegeName}</span>
                          <span className="cc-amb-branch-sub">
                            {app.branch} {app.city ? `• ${app.city}` : ''}
                          </span>
                        </div>
                      </td>

                      {/* Academic Year */}
                      <td>
                        <span className="cc-amb-year-pill">{app.academicYear}</span>
                      </td>

                      {/* IoT Knowledge */}
                      <td>
                        <span className="cc-amb-iot-badge" title={app.iotKnowledgeLevel}>
                          {app.iotKnowledgeLevel?.split('–')[0]?.trim() || app.iotKnowledgeLevel}
                        </span>
                      </td>

                      {/* Network Reach */}
                      <td>
                        <span className="cc-amb-reach-pill">{app.networkReach} students</span>
                      </td>

                      {/* Status */}
                      <td>
                        <span className={`cc-amb-status-badge ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="cc-amb-view-btn"
                          onClick={() => handleOpenDetailModal(app)}
                          title="View complete application details & update status"
                        >
                          <Eye size={15} />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Row */}
            <div className="cc-amb-pagination-row">
              <span className="cc-amb-pagination-count">
                Showing {applications.length} of {totalCount} applications
              </span>

              {totalPages > 1 && (
                <div className="cc-amb-pagination-controls">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="cc-amb-page-btn"
                  >
                    <ChevronLeft size={16} />
                    <span>Prev</span>
                  </button>

                  <span className="cc-amb-page-indicator">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="cc-amb-page-btn"
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* 5. Detailed View & Status Update Modal */}
      {selectedApp && (
        <div className="cc-modal-backdrop" onClick={handleCloseModal}>
          <div className="cc-amb-modal glass-panel" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="cc-amb-modal-header">
              <div>
                <div className="cc-amb-modal-id-row">
                  <span className="cc-amb-modal-id">{selectedApp.applicationId}</span>
                  <span className={`cc-amb-status-badge ${getStatusBadgeClass(modalStatus)}`}>
                    {modalStatus}
                  </span>
                </div>
                <h3>{selectedApp.fullName}</h3>
                <span className="cc-amb-modal-sub">
                  Submitted on{' '}
                  {new Date(selectedApp.createdAt).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short'
                  })}
                </span>
              </div>

              <button
                type="button"
                className="cc-modal-close-btn"
                onClick={handleCloseModal}
                title="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="cc-amb-modal-body">
              {/* Action Banner: Status & Admin Notes */}
              <div className="cc-amb-status-panel glass-panel">
                <div className="cc-amb-status-field">
                  <label>Update Candidate Status:</label>
                  <select
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value)}
                    className="cc-amb-modal-select"
                  >
                    <option value="Pending">Pending (Review In Progress)</option>
                    <option value="Shortlisted">Shortlisted for Interview</option>
                    <option value="Selected">Selected as Campus Ambassador</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div className="cc-amb-notes-field">
                  <label>Internal Admin Notes:</label>
                  <input
                    type="text"
                    value={modalNotes}
                    onChange={(e) => setModalNotes(e.target.value)}
                    placeholder="Add notes (e.g. Called candidate, highly motivated, interviewed on 28th Nov...)"
                    className="cc-amb-modal-input"
                  />
                </div>

                <button
                  type="button"
                  className="cc-amb-save-status-btn"
                  onClick={handleSaveStatus}
                  disabled={savingStatus}
                >
                  <Save size={16} />
                  <span>{savingStatus ? 'Saving...' : 'Save Status & Notes'}</span>
                </button>
              </div>

              {/* Sections Breakdown */}
              <div className="cc-amb-detail-sections">
                {/* 1. Personal & Contact Info */}
                <div className="cc-amb-detail-section">
                  <h4 className="cc-amb-detail-heading">1. Personal &amp; Contact Details</h4>
                  <div className="cc-amb-grid-2">
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Full Name:</span>
                      <strong>{selectedApp.fullName}</strong>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Email Address:</span>
                      <a href={`mailto:${selectedApp.email}`} className="cc-field-link">
                        <Mail size={13} /> {selectedApp.email}
                      </a>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Phone / WhatsApp:</span>
                      <a href={`https://wa.me/91${selectedApp.phone?.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="cc-field-link">
                        <Phone size={13} /> {selectedApp.phone}
                      </a>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">City:</span>
                      <span>{selectedApp.city}</span>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Gender:</span>
                      <span>{selectedApp.gender || 'Not specified'}</span>
                    </div>
                  </div>
                </div>

                {/* 2. College & Department */}
                <div className="cc-amb-detail-section">
                  <h4 className="cc-amb-detail-heading">2. College &amp; Academic Info</h4>
                  <div className="cc-amb-grid-2">
                    <div className="cc-amb-field cc-amb-field--full">
                      <span className="cc-field-label">College / University:</span>
                      <strong>{selectedApp.collegeName}</strong>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Campus Location:</span>
                      <span>{selectedApp.collegeLocation}</span>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Branch / Department:</span>
                      <span>{selectedApp.branch}</span>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Academic Year:</span>
                      <span className="cc-amb-year-pill">{selectedApp.academicYear}</span>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Roll Number:</span>
                      <span>{selectedApp.rollNumber || 'Not provided'}</span>
                    </div>
                  </div>
                </div>

                {/* 3. IoT & Technical Background */}
                <div className="cc-amb-detail-section">
                  <h4 className="cc-amb-detail-heading">3. IoT &amp; Technical Background</h4>
                  <div className="cc-amb-grid-2">
                    <div className="cc-amb-field cc-amb-field--full">
                      <span className="cc-field-label">IoT Knowledge Level:</span>
                      <strong style={{ color: 'var(--accent-primary)' }}>{selectedApp.iotKnowledgeLevel}</strong>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Interested in IoT &amp; Robotics:</span>
                      <span>{selectedApp.interestIotRobotics}</span>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Worked on Electronics/IoT Projects:</span>
                      <span>{selectedApp.workedOnProjects}</span>
                    </div>
                    {selectedApp.projectDescription && (
                      <div className="cc-amb-field cc-amb-field--full">
                        <span className="cc-field-label">Projects Description:</span>
                        <p className="cc-amb-text-block">{selectedApp.projectDescription}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. College Community & Networking */}
                <div className="cc-amb-detail-section">
                  <h4 className="cc-amb-detail-heading">4. Student Community &amp; Campus Clubs</h4>
                  <div className="cc-amb-grid-2">
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Approximate Student Reach:</span>
                      <strong>{selectedApp.networkReach} students</strong>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Active Student Network:</span>
                      <span>{selectedApp.hasActiveNetwork}</span>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">IoT Subject in Curriculum:</span>
                      <span>{selectedApp.hasIotCurriculum}</span>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">IoT Club in College:</span>
                      <span>{selectedApp.hasIotClub}</span>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Robotics Club in College:</span>
                      <span>{selectedApp.hasRoboticsClub}</span>
                    </div>
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Associated with Technical Society:</span>
                      <span>{selectedApp.associatedWithClub} {selectedApp.clubName ? `(${selectedApp.clubName})` : ''}</span>
                    </div>
                  </div>
                </div>

                {/* 5. Motivation & Promotion Strategy */}
                <div className="cc-amb-detail-section">
                  <h4 className="cc-amb-detail-heading">5. Motivation &amp; Promotion Strategy</h4>
                  <div className="cc-amb-grid-1">
                    <div className="cc-amb-field">
                      <span className="cc-field-label">Why they want to become UpVolt Campus Ambassador:</span>
                      <p className="cc-amb-text-block">{selectedApp.whyAmbassador}</p>
                    </div>

                    <div className="cc-amb-field">
                      <span className="cc-field-label">How they plan to promote UpVolt in their campus:</span>
                      <p className="cc-amb-text-block">{selectedApp.howPromote}</p>
                    </div>

                    <div className="cc-amb-field cc-amb-grid-2" style={{ padding: 0 }}>
                      <div>
                        <span className="cc-field-label">LinkedIn Profile:</span>
                        {selectedApp.linkedinUrl ? (
                          <a href={selectedApp.linkedinUrl} target="_blank" rel="noreferrer" className="cc-field-link">
                            <ExternalLink size={13} /> {selectedApp.linkedinUrl}
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Not provided</span>
                        )}
                      </div>

                      <div>
                        <span className="cc-field-label">Instagram Handle:</span>
                        <span>{selectedApp.instagramUrl || 'Not provided'}</span>
                      </div>
                    </div>

                    {selectedApp.additionalInfo && (
                      <div className="cc-amb-field">
                        <span className="cc-field-label">Additional Information:</span>
                        <p className="cc-amb-text-block">{selectedApp.additionalInfo}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="cc-amb-modal-footer">
              <span className="cc-amb-modal-footer-info">
                Agreed to Terms: {selectedApp.agreedToTerms ? 'Yes' : 'No'} • IP: {selectedApp.ipAddress || 'N/A'}
              </span>
              <button
                type="button"
                className="cc-btn cc-btn--secondary"
                onClick={handleCloseModal}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AmbassadorManagement;

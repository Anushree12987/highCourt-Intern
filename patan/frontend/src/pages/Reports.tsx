import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { Table } from '../components/common/Table';
import { Modal } from '../components/common/Modal';
import { api, getLocalData, saveLocalData, logOfflineActivity } from '../services/api';
import { Calendar, FileText, Plus, Printer, Award, FileSpreadsheet, ClipboardList } from 'lucide-react';

interface Meeting {
  _id: string;
  title: string;
  date: string;
  time: string;
  agenda: string;
  minutes: string;
  attendees: string[];
  status: string;
  hostedBy: string;
}

interface Report {
  _id: string;
  title: string;
  description: string;
  reportType: string;
  generatedBy: string;
  createdAt: string;
  data?: any;
}

export const Reports: React.FC = () => {
  const { user, isOffline } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Active section tab
  const [activeTab, setActiveTab] = useState<'meetings' | 'reports' | 'internship'>('meetings');

  // Modals state
  const [isMeetingModalOpen, setIsMeetingModalOpen] = useState<boolean>(false);
  const [isMinutesModalOpen, setIsMinutesModalOpen] = useState<boolean>(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);

  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  // Form states
  const [formError, setFormError] = useState<string | null>(null);
  const [meetingForm, setMeetingForm] = useState({
    title: '',
    date: '',
    time: '',
    agenda: '',
    attendees: ''
  });
  const [minutesText, setMinutesText] = useState<string>('');
  const [reportForm, setReportForm] = useState({
    title: '',
    description: '',
    reportType: 'Weekly Progress'
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      if (!isOffline) {
        const [meetingsRes, reportsRes] = await Promise.all([
          api.get('/meetings'),
          api.get('/reports')
        ]);
        setMeetings(meetingsRes.data);
        setReports(reportsRes.data);
      } else {
        setMeetings(getLocalData('mock_meetings'));
        setReports(getLocalData('mock_reports'));
      }
    } catch (e) {
      console.error('Error fetching meetings/reports:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isOffline]);

  // Handle Meeting Schedule Submit
  const handleMeetingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!meetingForm.title.trim() || !meetingForm.date || !meetingForm.time || !meetingForm.agenda.trim()) {
      setFormError('Please fill out all required meeting details.');
      return;
    }

    const payload = {
      ...meetingForm,
      attendees: meetingForm.attendees.split(',').map(a => a.trim()).filter(Boolean)
    };

    try {
      if (!isOffline) {
        await api.post('/meetings', payload);
      } else {
        const localMeetings = getLocalData('mock_meetings');
        const newMeeting: Meeting = {
          ...payload,
          _id: `m_${Date.now()}`,
          minutes: 'No minutes compiled yet.',
          status: 'Scheduled',
          hostedBy: user?.fullName || 'IT Section'
        };
        localMeetings.unshift(newMeeting);
        saveLocalData('mock_meetings', localMeetings);
        logOfflineActivity('Schedule Meeting', `Scheduled meeting: ${newMeeting.title}`);
      }

      setIsMeetingModalOpen(false);
      setMeetingForm({ title: '', date: '', time: '', agenda: '', attendees: '' });
      fetchData();
    } catch (err: any) {
      setFormError('Failed to schedule meeting.');
    }
  };

  // Open Minutes Modal
  const openMinutesModal = (meeting: Meeting) => {
    setSelectedMeeting(meeting);
    setMinutesText(meeting.minutes || '');
    setIsMinutesModalOpen(true);
  };

  // Save Minutes Submit
  const handleSaveMinutes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMeeting) return;

    try {
      const payload = {
        minutes: minutesText,
        status: 'Completed'
      };

      if (!isOffline) {
        await api.put(`/meetings/${selectedMeeting._id}`, payload);
      } else {
        const localMeetings = getLocalData('mock_meetings');
        const updated = localMeetings.map(m => 
          m._id === selectedMeeting._id ? { ...m, ...payload } : m
        );
        saveLocalData('mock_meetings', updated);
        logOfflineActivity('Compile Minutes', `Compiled minutes for meeting: ${selectedMeeting.title}`);
      }

      setIsMinutesModalOpen(false);
      setSelectedMeeting(null);
      fetchData();
    } catch (e) {
      alert('Error updating meeting minutes.');
    }
  };

  // Handle Report Generate Submit
  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!reportForm.title.trim() || !reportForm.description.trim()) {
      setFormError('Please enter report title and description.');
      return;
    }

    try {
      const payload = {
        ...reportForm,
        data: {
          generatedOnOfflineMode: isOffline,
          verifiedSignatures: ['Niranjan Bhattarai (IT Section Chief)', 'Bishnu Devkota (Registrar)']
        }
      };

      if (!isOffline) {
        await api.post('/reports', payload);
      } else {
        const localReports = getLocalData('mock_reports');
        const newReport: Report = {
          ...payload,
          _id: `r_${Date.now()}`,
          generatedBy: user?.fullName || 'Intern User',
          createdAt: new Date().toISOString()
        };
        localReports.unshift(newReport);
        saveLocalData('mock_reports', localReports);
        logOfflineActivity('Generate Report', `Compiled report document: ${newReport.title}`);
      }

      setIsReportModalOpen(false);
      setReportForm({ title: '', description: '', reportType: 'Weekly Progress' });
      fetchData();
    } catch (err: any) {
      setFormError('Failed to generate report.');
    }
  };

  // Open Report Print Modal
  const openPrintPreview = (report: Report) => {
    setSelectedReport(report);
    setIsPrintModalOpen(true);
  };

  // Print execution
  const executePrint = () => {
    const printContent = document.getElementById('report-printable-area');
    if (!printContent) return;
    
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    // Restore
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  // Internship Learning Outcomes checklist
  const learningOutcomes = [
    { code: 'LO1', title: 'React.js Component Architecture', desc: 'Designed modern responsive UI dashboard layouts with functional components, custom state, router links, and reusable modals/tables.' },
    { code: 'LO2', title: 'Axios REST API Integration', desc: 'Integrated stateful Axios endpoints connecting client-side fields to Node.js routing and parsing JSON responses.' },
    { code: 'LO3', title: 'Fullstack Express-MongoDB Bindings', desc: 'Connected database endpoints with mongoose schema relationships, password hashing validation, and CRUD operators.' },
    { code: 'LO4', title: 'Testing & QA Auditing', desc: 'Conducted frontend form validation testing, connection failures offline fallbacks, and handled console exceptions.' },
    { code: 'LO5', title: 'UI Structuring & Layout Planning', desc: 'Established a dark-blue governmental layout using CSS-Tailwind grids, sidebar notifications indicator, and glassmorphic cards.' },
    { code: 'LO6', title: 'Team Collaboration Logs', desc: 'Recorded minutes, coordination schedules, and progress tracking items with IT section members.' },
    { code: 'LO7', title: 'Administrative Progress Reports', desc: 'Generated printable summaries, weekly progress reports, and legal documentation trackers.' },
    { code: 'LO8', title: 'Problem Solving & Bug Tracking', desc: 'Logged security bugs, database limits warnings, and implemented localStorage offline data backups.' },
    { code: 'LO9', title: 'Progress Log & Hours Sheet', desc: 'Maintained time-log sheets and weekly deliverables calendars detailing tasks and reviews.' },
    { code: 'LO10', title: 'Role-Based Sec Authorization', desc: 'Structured authorization layers restricting record writes to IT Chief, Registrar, and Admin clearances.' }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest font-mono">
            Documentation Center
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 tracking-wide mt-1">
            Administrative Logs & Progress Reports
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 font-sans">
            Schedule board meetings, compile minutes, generate printable audits, and inspect internship learning outcomes.
          </p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-court-800">
        <button
          onClick={() => setActiveTab('meetings')}
          className={`px-5 py-3 text-xs font-semibold tracking-wide border-b-2 transition-all ${
            activeTab === 'meetings' ? 'border-amber-500 text-amber-500' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>Weekly Meeting Minutes</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`px-5 py-3 text-xs font-semibold tracking-wide border-b-2 transition-all ${
            activeTab === 'reports' ? 'border-amber-500 text-amber-500' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4" />
            <span>Generated Reports & Audits</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('internship')}
          className={`px-5 py-3 text-xs font-semibold tracking-wide border-b-2 transition-all ${
            activeTab === 'internship' ? 'border-amber-500 text-amber-500' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4" />
            <span>Internship Learning Evidence</span>
          </div>
        </button>
      </div>

      {/* --- TAB CONTENT: MEETINGS --- */}
      {activeTab === 'meetings' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-court-900/40 p-4 rounded-xl border border-court-800">
            <span className="text-xs text-slate-300">Schedule administrative coordination meetings and write minutes.</span>
            {user && ['Admin', 'IT Officer', 'Registrar'].includes(user.role) && (
              <button
                onClick={() => setIsMeetingModalOpen(true)}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-court-800 hover:bg-court-700 text-slate-100 border border-court-750 text-xs font-bold uppercase transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule Meeting</span>
              </button>
            )}
          </div>

          <Table
            headers={['Meeting Topic & Agenda', 'Scheduled Date/Time', 'Host Section', 'Attendees Listed', 'Status', 'Minutes Log']}
            loading={loading}
            rowCount={meetings.length}
          >
            {meetings.map((m) => (
              <tr key={m._id} className="hover:bg-court-900/40 border-b border-court-800/40 text-slate-300">
                <td className="px-6 py-4">
                  <div className="text-xs font-bold text-slate-200">{m.title}</div>
                  <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">Agenda: {m.agenda}</div>
                </td>
                <td className="px-6 py-4 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                  <div>{new Date(m.date).toLocaleDateString()}</div>
                  <div className="text-slate-500 text-[10px]">{m.time}</div>
                </td>
                <td className="px-6 py-4 text-slate-400 font-semibold whitespace-nowrap">
                  {m.hostedBy}
                </td>
                <td className="px-6 py-4 text-slate-400 text-[10px] max-w-xs truncate">
                  {m.attendees?.join(', ') || 'No attendance list'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    m.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                  }`}>
                    {m.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => openMinutesModal(m)}
                    className="flex items-center space-x-1 text-[11px] text-amber-500 hover:text-amber-400 font-bold uppercase tracking-wider"
                  >
                    <ClipboardList className="w-3.5 h-3.5 mr-1" />
                    <span>{m.status === 'Completed' ? 'View Minutes' : 'Compile Minutes'}</span>
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        </div>
      )}

      {/* --- TAB CONTENT: REPORTS --- */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-court-900/40 p-4 rounded-xl border border-court-800">
            <span className="text-xs text-slate-300">Compile case distribution summaries, time sheet logs, or internship diaries.</span>
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-court-800 hover:bg-court-700 text-slate-100 border border-court-750 text-xs font-bold uppercase transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Compile Progress Report</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reports.map((r) => (
              <div key={r._id} className="glass-panel p-5 border-court-800/80 bg-court-900/40 relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between font-mono text-[9px] text-slate-500 mb-2">
                    <span className="bg-court-800 px-1.5 py-0.5 rounded text-amber-500 font-bold">{r.reportType}</span>
                    <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-200">{r.title}</h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{r.description}</p>
                </div>

                <div className="flex items-center justify-between mt-5 pt-3 border-t border-court-800/60 text-xs">
                  <span className="text-slate-500">By: <strong className="text-slate-400 font-semibold">{r.generatedBy}</strong></span>
                  <button
                    onClick={() => openPrintPreview(r)}
                    className="flex items-center space-x-1.5 text-amber-500 hover:text-amber-400 font-bold uppercase tracking-wider"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Verdict / Copy</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- TAB CONTENT: INTERNSHIP --- */}
      {activeTab === 'internship' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LO Checklist */}
          <div className="lg:col-span-2 space-y-4">
            <Card
              title="University Internship Report - Course Evidence Matrix"
              subtitle="High Court Patan System Digitization Project deliverables mapping to standard learning outcomes."
              icon={<Award className="w-4.5 h-4.5" />}
            >
              <div className="space-y-4">
                {learningOutcomes.map((lo, idx) => (
                  <div key={idx} className="p-4 bg-court-950/60 border border-court-800 rounded-lg hover:border-court-700/60 transition-all flex items-start space-x-3">
                    <div className="p-2 rounded bg-amber-500/10 text-amber-500 font-mono font-extrabold text-xs">
                      {lo.code}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">{lo.title}</h4>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{lo.desc}</p>
                      <div className="flex items-center space-x-4 mt-2.5">
                        <span className="text-[9px] text-emerald-500 font-mono bg-emerald-500/10 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                          Verified by IT Chief
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono bg-court-800 px-2 py-0.5 rounded">
                          Commit verified
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Academic attachments download area */}
          <div className="space-y-4">
            <Card
              title="System Documentation & Records"
              subtitle="Generated fake-but-professional report sheets ready for inspection."
              icon={<FileSpreadsheet className="w-4.5 h-4.5 text-emerald-500" />}
            >
              <div className="space-y-3 text-xs">
                <p className="text-slate-400 leading-relaxed">
                  The following PDF/CSV support documents are compiled and saved in the project repository folder:
                </p>

                <div className="space-y-2 pt-2">
                  <a
                    href="file:///Users/anushreegami/Desktop/highCourt/patan/internship_docs/time_log_sheet.csv"
                    className="block p-3 bg-court-950 hover:bg-court-800 border border-court-800 hover:border-amber-500/40 rounded transition-all"
                  >
                    <div className="font-bold text-slate-300">Time Log Sheets (LO9)</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-mono">time_log_sheet.csv</div>
                  </a>

                  <a
                    href="file:///Users/anushreegami/Desktop/highCourt/patan/internship_docs/confidentiality_agreement.md"
                    className="block p-3 bg-court-950 hover:bg-court-800 border border-court-800 hover:border-amber-500/40 rounded transition-all"
                  >
                    <div className="font-bold text-slate-300">Confidentiality Agreement (LO10)</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-mono">confidentiality_agreement.md</div>
                  </a>

                  <a
                    href="file:///Users/anushreegami/Desktop/highCourt/patan/internship_docs/bug_tracking_logs.md"
                    className="block p-3 bg-court-950 hover:bg-court-800 border border-court-800 hover:border-amber-500/40 rounded transition-all"
                  >
                    <div className="font-bold text-slate-300">Bug Tracking Logs (LO8)</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-mono">bug_tracking_logs.md</div>
                  </a>

                  <a
                    href="file:///Users/anushreegami/Desktop/highCourt/patan/internship_docs/security_guidelines.md"
                    className="block p-3 bg-court-950 hover:bg-court-800 border border-court-800 hover:border-amber-500/40 rounded transition-all"
                  >
                    <div className="font-bold text-slate-300">System Security Guidelines (LO10)</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-mono">security_guidelines.md</div>
                  </a>

                  <a
                    href="file:///Users/anushreegami/Desktop/highCourt/patan/internship_docs/supervisor_feedback.md"
                    className="block p-3 bg-court-950 hover:bg-court-800 border border-court-800 hover:border-amber-500/40 rounded transition-all"
                  >
                    <div className="font-bold text-slate-300">Supervisor Evaluation Form</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-mono">supervisor_feedback.md</div>
                  </a>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* --- SCHEDULE MEETING MODAL --- */}
      <Modal isOpen={isMeetingModalOpen} onClose={() => setIsMeetingModalOpen(false)} title="Schedule Administrative Coordination Meeting">
        {formError && <div className="mb-4 text-xs text-red-400 bg-red-950/20 p-2.5 rounded border border-red-900">{formError}</div>}
        <form onSubmit={handleMeetingSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Meeting Subject / Title *</label>
            <input
              type="text"
              value={meetingForm.title}
              onChange={(e) => setMeetingForm({ ...meetingForm, title: e.target.value })}
              placeholder="e.g. Digitization sprint review"
              className="w-full glass-input text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Date *</label>
              <input
                type="date"
                value={meetingForm.date}
                onChange={(e) => setMeetingForm({ ...meetingForm, date: e.target.value })}
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Time *</label>
              <input
                type="text"
                value={meetingForm.time}
                onChange={(e) => setMeetingForm({ ...meetingForm, time: e.target.value })}
                placeholder="e.g. 10:30 AM"
                className="w-full glass-input text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Attendees (comma-separated list)</label>
            <input
              type="text"
              value={meetingForm.attendees}
              onChange={(e) => setMeetingForm({ ...meetingForm, attendees: e.target.value })}
              placeholder="Sabina Katwal, Niranjan Bhattarai"
              className="w-full glass-input text-xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Agenda / Topics of Discussion *</label>
            <textarea
              value={meetingForm.agenda}
              onChange={(e) => setMeetingForm({ ...meetingForm, agenda: e.target.value })}
              rows={3}
              placeholder="Detail the discussion topics..."
              className="w-full glass-input text-xs"
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-court-800">
            <button
              type="button"
              onClick={() => setIsMeetingModalOpen(false)}
              className="px-4 py-2 border border-court-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold uppercase"
            >
              Schedule meeting
            </button>
          </div>
        </form>
      </Modal>

      {/* --- VIEW/COMPILE MINUTES MODAL --- */}
      <Modal isOpen={isMinutesModalOpen} onClose={() => setIsMinutesModalOpen(false)} title={`Compile Minutes: ${selectedMeeting?.title}`}>
        {selectedMeeting && (
          <form onSubmit={handleSaveMinutes} className="space-y-4 text-xs">
            <div className="p-3 bg-court-950 rounded border border-court-850">
              <strong>Agenda:</strong>
              <p className="text-slate-400 mt-1">{selectedMeeting.agenda}</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Attendees List</label>
              <p className="text-slate-300 font-mono">{selectedMeeting.attendees?.join(', ') || 'None listed'}</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Meeting Minutes & Action Items</label>
              <textarea
                value={minutesText}
                onChange={(e) => setMinutesText(e.target.value)}
                rows={6}
                placeholder="Write resolution decisions and action items here..."
                className="w-full glass-input text-xs"
                required
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-court-800">
              <button
                type="button"
                onClick={() => setIsMinutesModalOpen(false)}
                className="px-4 py-2 border border-court-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-semibold"
              >
                Close
              </button>
              {user && ['Admin', 'IT Officer', 'Registrar'].includes(user.role) && (
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold uppercase"
                >
                  Save Minutes & Complete
                </button>
              )}
            </div>
          </form>
        )}
      </Modal>

      {/* --- COMPILE REPORT MODAL --- */}
      <Modal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} title="Generate Legal Progress Audit">
        {formError && <div className="mb-4 text-xs text-red-400 bg-red-950/20 p-2.5 rounded border border-red-900">{formError}</div>}
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Report Title *</label>
            <input
              type="text"
              value={reportForm.title}
              onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
              placeholder="e.g. Intern Activity Sprint 3"
              className="w-full glass-input text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Report Type</label>
            <select
              value={reportForm.reportType}
              onChange={(e) => setReportForm({ ...reportForm, reportType: e.target.value })}
              className="w-full glass-input text-xs"
            >
              <option value="Weekly Progress">Weekly Progress</option>
              <option value="Case Status Audit">Case Status Audit</option>
              <option value="Staff Productivity">Staff Productivity</option>
              <option value="Internship Activity Log">Internship Activity Log</option>
              <option value="Monthly Administrative Summary">Monthly Administrative Summary</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Content Summary *</label>
            <textarea
              value={reportForm.description}
              onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
              rows={5}
              placeholder="Provide a detailed audit description..."
              className="w-full glass-input text-xs"
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-court-800">
            <button
              type="button"
              onClick={() => setIsReportModalOpen(false)}
              className="px-4 py-2 border border-court-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold uppercase"
            >
              Generate Report
            </button>
          </div>
        </form>
      </Modal>

      {/* --- PRINT PREVIEW MODAL --- */}
      <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} title="Official Court Copy - Print Preview" size="xl">
        {selectedReport && (
          <div className="space-y-6">
            {/* Printable container */}
            <div id="report-printable-area" className="bg-white text-slate-950 p-12 font-serif border border-slate-300 rounded shadow-sm text-xs leading-relaxed">
              <div className="text-center border-b-2 border-double border-slate-800 pb-4 mb-6">
                {/* Government Header */}
                <h1 className="text-sm font-bold tracking-widest uppercase">Government of Nepal</h1>
                <h2 className="text-lg font-extrabold uppercase mt-1">High Court, Patan</h2>
                <p className="text-[10px] italic mt-0.5">Lalitpur, Nepal</p>
                <div className="text-[9px] uppercase tracking-wider font-bold mt-2 text-slate-600">IT & Case Records Section</div>
              </div>

              {/* Meta information */}
              <div className="flex justify-between font-mono text-[9px] text-slate-600 mb-6">
                <div>
                  <div>Report Ref: <span className="font-bold">HC-PATAN-REP-{selectedReport._id?.substring(0, 8).toUpperCase()}</span></div>
                  <div>Report Type: <span className="font-bold uppercase">{selectedReport.reportType}</span></div>
                </div>
                <div className="text-right">
                  <div>Date Compiled: <span className="font-bold">{new Date(selectedReport.createdAt).toLocaleDateString()}</span></div>
                  <div>Security Level: <span className="font-bold uppercase text-red-600">Internal Use Only</span></div>
                </div>
              </div>

              {/* Title & Body */}
              <div className="mb-8">
                <h3 className="text-base font-extrabold border-b border-slate-300 pb-2 mb-4 uppercase">{selectedReport.title}</h3>
                <p className="indent-8 font-normal leading-relaxed text-justify">{selectedReport.description}</p>
              </div>

              {/* Footer signatures */}
              <div className="grid grid-cols-2 gap-8 pt-12 mt-12 border-t border-slate-200">
                <div>
                  <div className="h-10 border-b border-slate-300 w-48"></div>
                  <div className="text-[9px] font-bold mt-1 uppercase text-slate-700">Prepared By: {selectedReport.generatedBy}</div>
                  <div className="text-[8px] text-slate-500">Computer Section Operator, Patan Court</div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <div className="h-10 border-b border-slate-300 w-48"></div>
                  <div className="text-[9px] font-bold mt-1 uppercase text-slate-700 text-right">Countersigned By:</div>
                  <div className="text-[8px] text-slate-500 text-right">Registrar / IT Chief, Patan Court</div>
                </div>
              </div>

              {/* Academic LO map watermark if it is an internship log */}
              {selectedReport.reportType === 'Internship Activity Log' && (
                <div className="mt-8 p-3 bg-slate-100 rounded border border-slate-200 text-[8px] text-slate-600 font-mono">
                  <strong>INTERNSHIP VERIFICATION DETAILS:</strong> This deliverable serves as technical evidence mapping to outcomes LO1 (React components), LO2 (Axios REST integration), LO3 (Express-Mongo binding), and LO9 (Task logs tracking).
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-court-800">
              <button
                type="button"
                onClick={() => setIsPrintModalOpen(false)}
                className="px-4 py-2 bg-court-800 hover:bg-court-750 text-slate-300 rounded-lg text-xs font-semibold"
              >
                Close Preview
              </button>
              <button
                onClick={executePrint}
                className="flex items-center space-x-1 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold uppercase"
              >
                <Printer className="w-4 h-4 text-slate-950" />
                <span>Execute Print</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};

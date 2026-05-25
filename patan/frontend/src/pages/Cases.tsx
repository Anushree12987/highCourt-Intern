import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Table } from '../components/common/Table';
import { Modal } from '../components/common/Modal';
import { api, getLocalData, saveLocalData, logOfflineActivity } from '../services/api';
import { Search, Filter, Plus, Eye, Edit, Trash2, FilePlus, Calendar, User, FileText, CheckCircle2 } from 'lucide-react';

interface CaseDoc {
  title: string;
  url: string;
  uploadedAt: string;
}

interface CourtCase {
  _id: string;
  caseId: string;
  plaintiff: string;
  defendant: string;
  caseType: string;
  hearingDate: string;
  status: string;
  assignedJudge: string;
  description: string;
  filingDate: string;
  documents: CaseDoc[];
}

export const Cases: React.FC = () => {
  const { user, isOffline } = useAuth();
  const [cases, setCases] = useState<CourtCase[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Search & Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');

  // Modals state
  const [isRegisterOpen, setIsRegisterOpen] = useState<boolean>(false);
  const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [selectedCase, setSelectedCase] = useState<CourtCase | null>(null);

  // Form states
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    caseId: '',
    plaintiff: '',
    defendant: '',
    caseType: 'Civil',
    hearingDate: '',
    status: 'Pending',
    assignedJudge: '',
    description: ''
  });
  
  // Document upload state
  const [docTitle, setDocTitle] = useState<string>('');
  const [docUrl, setDocUrl] = useState<string>('');
  const [docError, setDocError] = useState<string | null>(null);

  const fetchCases = async () => {
    setLoading(true);
    try {
      if (!isOffline) {
        // Query params
        const params: any = {};
        if (statusFilter) params.status = statusFilter;
        if (typeFilter) params.type = typeFilter;
        if (searchTerm) params.search = searchTerm;

        const res = await api.get('/cases', { params });
        setCases(res.data);
      } else {
        const localCases = getLocalData('mock_cases');
        let filtered = [...localCases];

        if (statusFilter) {
          filtered = filtered.filter(c => c.status === statusFilter);
        }
        if (typeFilter) {
          filtered = filtered.filter(c => c.caseType === typeFilter);
        }
        if (searchTerm) {
          const s = searchTerm.toLowerCase();
          filtered = filtered.filter(
            c =>
              c.caseId.toLowerCase().includes(s) ||
              c.plaintiff.toLowerCase().includes(s) ||
              c.defendant.toLowerCase().includes(s) ||
              c.assignedJudge.toLowerCase().includes(s)
          );
        }
        setCases(filtered);
      }
    } catch (error) {
      console.error('Error fetching cases:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [isOffline, statusFilter, typeFilter, searchTerm]);

  // Form input handler
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Submit Register Case
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (!formData.caseId.trim() || !formData.plaintiff.trim() || !formData.defendant.trim() || !formData.assignedJudge.trim() || !formData.hearingDate) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      if (!isOffline) {
        await api.post('/cases', formData);
      } else {
        // Mock Register
        const localCases = getLocalData('mock_cases');
        const exists = localCases.some(c => c.caseId.toLowerCase() === formData.caseId.toLowerCase());
        if (exists) {
          setFormError('Case with this ID already exists in systems.');
          return;
        }

        const newCase: CourtCase = {
          ...formData,
          _id: `c_${Date.now()}`,
          filingDate: new Date().toISOString(),
          documents: []
        };

        localCases.unshift(newCase);
        saveLocalData('mock_cases', localCases);
        logOfflineActivity('Register Case', `Registered case file ${newCase.caseId}`);
      }

      setIsRegisterOpen(false);
      // Reset form
      setFormData({
        caseId: '',
        plaintiff: '',
        defendant: '',
        caseType: 'Civil',
        hearingDate: '',
        status: 'Pending',
        assignedJudge: '',
        description: ''
      });
      fetchCases();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error registering case file.');
    }
  };

  // Open Edit Modal
  const openEditModal = (courtCase: CourtCase) => {
    setSelectedCase(courtCase);
    setFormData({
      caseId: courtCase.caseId,
      plaintiff: courtCase.plaintiff,
      defendant: courtCase.defendant,
      caseType: courtCase.caseType,
      hearingDate: courtCase.hearingDate.split('T')[0],
      status: courtCase.status,
      assignedJudge: courtCase.assignedJudge,
      description: courtCase.description
    });
    setIsEditOpen(true);
  };

  // Submit Edit Case
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!selectedCase) return;

    try {
      if (!isOffline) {
        await api.put(`/cases/${selectedCase._id}`, formData);
      } else {
        // Mock Update
        const localCases = getLocalData('mock_cases');
        const updated = localCases.map(c => 
          c._id === selectedCase._id ? { ...c, ...formData } : c
        );
        saveLocalData('mock_cases', updated);
        logOfflineActivity('Update Case', `Modified details of case ${selectedCase.caseId}`);
      }

      setIsEditOpen(false);
      setSelectedCase(null);
      fetchCases();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error updating case file.');
    }
  };

  // Delete Case File
  const handleDeleteCase = async (id: string, caseIdStr: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete Case ID: ${caseIdStr} from Supreme Court logs?`)) return;

    try {
      if (!isOffline) {
        await api.delete(`/cases/${id}`);
      } else {
        const localCases = getLocalData('mock_cases');
        const filtered = localCases.filter(c => c._id !== id);
        saveLocalData('mock_cases', filtered);
        logOfflineActivity('Delete Case', `Deleted case file ${caseIdStr}`);
      }
      fetchCases();
    } catch (error) {
      alert('Unauthorized or connection error while deleting case file.');
    }
  };

  // Upload Document
  const handleDocUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocError(null);
    if (!selectedCase) return;

    if (!docTitle.trim() || !docUrl.trim()) {
      setDocError('Please enter document title and URL.');
      return;
    }

    try {
      const newDoc = { title: docTitle, url: docUrl, uploadedAt: new Date().toISOString() };
      
      if (!isOffline) {
        const res = await api.post(`/cases/${selectedCase._id}/documents`, newDoc);
        setSelectedCase(res.data);
      } else {
        // Mock document upload
        const localCases = getLocalData('mock_cases');
        const updated = localCases.map(c => {
          if (c._id === selectedCase._id) {
            const docs = c.documents || [];
            return { ...c, documents: [...docs, newDoc] };
          }
          return c;
        });

        saveLocalData('mock_cases', updated);
        const match = updated.find(c => c._id === selectedCase._id);
        if (match) setSelectedCase(match);
        logOfflineActivity('Upload Document', `Uploaded document: "${docTitle}" for Case ${selectedCase.caseId}`);
      }

      // Reset
      setDocTitle('');
      setDocUrl('');
      fetchCases();
    } catch (err: any) {
      setDocError('Failed to append document.');
    }
  };

  // Open Details Modal
  const openDetailsModal = (courtCase: CourtCase) => {
    setSelectedCase(courtCase);
    setIsDetailsOpen(true);
  };

  const isEditor = user && ['Admin', 'IT Officer', 'Registrar'].includes(user.role);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest font-mono">
            Judicial Section
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 tracking-wide mt-1">
            Court Case Registry
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 font-sans">
            Search, filter, view details, upload legal files, and audit dispute hearings.
          </p>
        </div>
        {isEditor && (
          <button
            onClick={() => setIsRegisterOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs uppercase tracking-wide transition-all shadow-lg hover:shadow-amber-500/10 self-start md:self-auto"
          >
            <Plus className="w-4 h-4 text-slate-950 stroke-[3px]" />
            <span>Register New Case</span>
          </button>
        )}
      </div>

      {/* Search and Filters Bar */}
      <div className="glass-panel p-4 flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Case ID, Plaintiff, Defendant, Judge..."
            className="w-full pl-10 glass-input text-xs"
          />
        </div>

        {/* Filters */}
        <div className="flex w-full md:w-auto items-center space-x-3">
          <div className="flex items-center space-x-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-amber-500 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="glass-input text-xs py-2 w-full md:w-40"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Hearing Scheduled">Hearing Scheduled</option>
              <option value="Under Review">Under Review</option>
              <option value="Resolved">Resolved</option>
              <option value="Adjourned">Adjourned</option>
            </select>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="glass-input text-xs py-2 w-full md:w-36"
          >
            <option value="">All Types</option>
            <option value="Civil">Civil</option>
            <option value="Criminal">Criminal</option>
            <option value="Writ">Writ</option>
            <option value="Appeals">Appeals</option>
            <option value="Constitutional">Constitutional</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <Table
        headers={['Case ID', 'Case Type', 'Plaintiff vs Defendant', 'Hearing Date', 'Assigned Judge', 'Status', 'Actions']}
        loading={loading}
        rowCount={cases.length}
        emptyMessage="No court case records match filters."
      >
        {cases.map((c) => (
          <tr key={c._id} className="hover:bg-court-900/40 border-b border-court-800/40 text-slate-300">
            <td className="px-6 py-4.5 font-mono font-bold text-amber-500 text-[11px] whitespace-nowrap">
              {c.caseId}
            </td>
            <td className="px-6 py-4.5 font-semibold text-slate-400">
              {c.caseType}
            </td>
            <td className="px-6 py-4.5 font-medium text-slate-100 max-w-xs truncate">
              <div>{c.plaintiff}</div>
              <div className="text-[10px] text-slate-500 font-mono italic">versus</div>
              <div>{c.defendant}</div>
            </td>
            <td className="px-6 py-4.5 text-slate-300 font-mono whitespace-nowrap">
              {new Date(c.hearingDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
            </td>
            <td className="px-6 py-4.5 text-slate-400 font-medium">
              {c.assignedJudge}
            </td>
            <td className="px-6 py-4.5 whitespace-nowrap">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                c.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                c.status === 'Hearing Scheduled' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                c.status === 'Pending' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                'bg-slate-500/10 text-slate-400 border-slate-500/20'
              }`}>
                {c.status}
              </span>
            </td>
            <td className="px-6 py-4.5 whitespace-nowrap">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => openDetailsModal(c)}
                  className="p-1.5 rounded bg-court-900 border border-court-800 hover:border-amber-500/40 text-slate-300 hover:text-amber-500 transition-colors"
                  title="View Details & Documents"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
                {isEditor && (
                  <>
                    <button
                      onClick={() => openEditModal(c)}
                      className="p-1.5 rounded bg-court-900 border border-court-800 hover:border-blue-500/40 text-slate-300 hover:text-blue-400 transition-colors"
                      title="Edit Case Details"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCase(c._id, c.caseId)}
                      className="p-1.5 rounded bg-red-950/20 border border-red-900/30 hover:border-red-500/40 text-red-400 hover:text-red-300 transition-colors"
                      title="Delete Case File"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {/* --- REGISTER CASE MODAL --- */}
      <Modal isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} title="Register Court Dispute File" size="lg">
        {formError && (
          <div className="mb-5 p-3 rounded-lg bg-red-950/20 border border-red-900/50 text-xs text-red-400">
            {formError}
          </div>
        )}
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Case ID *</label>
              <input
                type="text"
                name="caseId"
                value={formData.caseId}
                onChange={handleInputChange}
                placeholder="e.g. HC-080-CV-0504"
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Case Type</label>
              <select name="caseType" value={formData.caseType} onChange={handleInputChange} className="w-full glass-input text-xs">
                <option value="Civil">Civil</option>
                <option value="Criminal">Criminal</option>
                <option value="Writ">Writ</option>
                <option value="Appeals">Appeals</option>
                <option value="Constitutional">Constitutional</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Plaintiff / Appellant *</label>
              <input
                type="text"
                name="plaintiff"
                value={formData.plaintiff}
                onChange={handleInputChange}
                placeholder="Full name or institution"
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Defendant / Respondent *</label>
              <input
                type="text"
                name="defendant"
                value={formData.defendant}
                onChange={handleInputChange}
                placeholder="Full name or institution"
                className="w-full glass-input text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Hearing Date *</label>
              <input
                type="date"
                name="hearingDate"
                value={formData.hearingDate}
                onChange={handleInputChange}
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Assigned Judge *</label>
              <input
                type="text"
                name="assignedJudge"
                value={formData.assignedJudge}
                onChange={handleInputChange}
                placeholder="Hon. Full Name"
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Status</label>
              <select name="status" value={formData.status} onChange={handleInputChange} className="w-full glass-input text-xs">
                <option value="Pending">Pending</option>
                <option value="Hearing Scheduled">Hearing Scheduled</option>
                <option value="Under Review">Under Review</option>
                <option value="Resolved">Resolved</option>
                <option value="Adjourned">Adjourned</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Dispute Summary / Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              placeholder="Provide a short summary of the legal dispute, claims, and background..."
              className="w-full glass-input text-xs"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-court-800">
            <button
              type="button"
              onClick={() => setIsRegisterOpen(false)}
              className="px-4 py-2 border border-court-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold uppercase tracking-wide"
            >
              Create Registry File
            </button>
          </div>
        </form>
      </Modal>

      {/* --- EDIT CASE MODAL --- */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Update Court Case File" size="lg">
        {formError && (
          <div className="mb-5 p-3 rounded-lg bg-red-950/20 border border-red-900/50 text-xs text-red-400">
            {formError}
          </div>
        )}
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Hearing Date</label>
              <input
                type="date"
                name="hearingDate"
                value={formData.hearingDate}
                onChange={handleInputChange}
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Assigned Judge</label>
              <input
                type="text"
                name="assignedJudge"
                value={formData.assignedJudge}
                onChange={handleInputChange}
                className="w-full glass-input text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Status</label>
              <select name="status" value={formData.status} onChange={handleInputChange} className="w-full glass-input text-xs">
                <option value="Pending">Pending</option>
                <option value="Hearing Scheduled">Hearing Scheduled</option>
                <option value="Under Review">Under Review</option>
                <option value="Resolved">Resolved</option>
                <option value="Adjourned">Adjourned</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Case Type</label>
              <select name="caseType" value={formData.caseType} onChange={handleInputChange} className="w-full glass-input text-xs">
                <option value="Civil">Civil</option>
                <option value="Criminal">Criminal</option>
                <option value="Writ">Writ</option>
                <option value="Appeals">Appeals</option>
                <option value="Constitutional">Constitutional</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Dispute Summary / Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full glass-input text-xs"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-court-800">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="px-4 py-2 border border-court-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold uppercase tracking-wide"
            >
              Save Modifications
            </button>
          </div>
        </form>
      </Modal>

      {/* --- CASE DETAILS & DOCUMENTS MODAL --- */}
      <Modal isOpen={isDetailsOpen} onClose={() => setIsDetailsOpen(false)} title={`Dispute Docket: ${selectedCase?.caseId}`} size="lg">
        {selectedCase && (
          <div className="space-y-6">
            {/* Meta Grid */}
            <div className="grid grid-cols-2 gap-4 bg-court-950/60 p-4 rounded-lg border border-court-800 font-sans text-xs">
              <div>
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider mb-0.5">Plaintiff / Appellant</span>
                <span className="text-slate-200 font-bold flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>{selectedCase.plaintiff}</span>
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider mb-0.5">Defendant / Respondent</span>
                <span className="text-slate-200 font-bold flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>{selectedCase.defendant}</span>
                </span>
              </div>
              <div className="mt-2">
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider mb-0.5">Assigned Judge Bench</span>
                <span className="text-slate-300 font-medium">{selectedCase.assignedJudge}</span>
              </div>
              <div className="mt-2">
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider mb-0.5">Hearing Date</span>
                <span className="text-slate-300 font-medium flex items-center space-x-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{new Date(selectedCase.hearingDate).toLocaleDateString()}</span>
                </span>
              </div>
              <div className="mt-2">
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider mb-0.5">Filing / Registry Date</span>
                <span className="text-slate-400">{new Date(selectedCase.filingDate).toLocaleDateString()}</span>
              </div>
              <div className="mt-2">
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider mb-0.5">Case Category</span>
                <span className="text-slate-300 font-semibold">{selectedCase.caseType}</span>
              </div>
            </div>

            {/* Description Summary */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                <FileText className="w-4 h-4 text-amber-500" />
                <span>Case Background Summary</span>
              </h4>
              <p className="text-xs leading-relaxed text-slate-400 bg-court-950/20 p-3 rounded border border-court-800/40">
                {selectedCase.description || 'No background description filed.'}
              </p>
            </div>

            {/* Documents List */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Attached Court Files ({selectedCase.documents?.length || 0})</span>
              </h4>

              {selectedCase.documents?.length === 0 ? (
                <div className="p-3 text-center text-xs text-slate-500 italic bg-court-950/40 rounded border border-court-800/20">
                  No attachments linked to this case file.
                </div>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedCase.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 bg-court-950/80 border border-court-800 rounded text-xs">
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="text-slate-200 font-medium truncate">{doc.title}</span>
                      </div>
                      <div className="flex items-center space-x-4 shrink-0">
                        <span className="text-[9px] text-slate-500 font-mono">
                          {new Date(doc.uploadedAt).toLocaleDateString()}
                        </span>
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] text-amber-500 hover:text-amber-400 font-bold uppercase tracking-wider hover:underline"
                        >
                          View Copy
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Document Upload Form (IT Section/Registrar/Admin only) */}
            {isEditor && (
              <div className="border-t border-court-800 pt-4">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                  <FilePlus className="w-4 h-4 text-amber-500" />
                  <span>Attach Legal Document</span>
                </h4>
                {docError && (
                  <div className="mb-3 p-2 bg-red-950/20 border border-red-900/50 text-[10px] text-red-400 rounded">
                    {docError}
                  </div>
                )}
                <form onSubmit={handleDocUpload} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                  <div className="md:col-span-1">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Document Label</label>
                    <input
                      type="text"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      placeholder="e.g. Writ Appeal Copy"
                      className="w-full glass-input text-xs py-2"
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Document Storage Link</label>
                    <input
                      type="text"
                      value={docUrl}
                      onChange={(e) => setDocUrl(e.target.value)}
                      placeholder="e.g. https://storage.gov/docs/wr.pdf"
                      className="w-full glass-input text-xs py-2"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 px-3 rounded-lg bg-court-800 hover:bg-court-700 text-slate-200 border border-court-750 text-xs font-bold uppercase tracking-wide transition-colors"
                  >
                    Upload File
                  </button>
                </form>
              </div>
            )}

            {/* Close footer */}
            <div className="flex justify-end pt-4 border-t border-court-800">
              <button
                type="button"
                onClick={() => setIsDetailsOpen(false)}
                className="px-4 py-2 bg-court-800 hover:bg-court-750 text-slate-300 rounded-lg text-xs font-semibold"
              >
                Close File Details
              </button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};

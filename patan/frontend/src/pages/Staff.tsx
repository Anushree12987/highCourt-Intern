import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Table } from '../components/common/Table';
import { Modal } from '../components/common/Modal';
import { api, getLocalData, saveLocalData, logOfflineActivity } from '../services/api';
import { Search, Filter, Plus, Edit, Trash2, Mail, Phone, Calendar, Landmark, Briefcase } from 'lucide-react';

interface StaffMember {
  _id: string;
  staffId: string;
  fullName: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  joiningDate: string;
  status: string;
}

export const Staff: React.FC = () => {
  const { user, isOffline } = useAuth();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Search & Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [deptFilter, setDeptFilter] = useState<string>('');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
  const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);

  // Form states
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    staffId: '',
    fullName: '',
    email: '',
    phone: '',
    designation: '',
    department: 'Administration',
    joiningDate: '',
    status: 'Active'
  });

  const fetchStaff = async () => {
    setLoading(true);
    try {
      if (!isOffline) {
        const params: any = {};
        if (deptFilter) params.department = deptFilter;
        if (searchTerm) params.search = searchTerm;

        const res = await api.get('/staff', { params });
        setStaff(res.data);
      } else {
        const localStaff = getLocalData('mock_staff');
        let filtered = [...localStaff];

        if (deptFilter) {
          filtered = filtered.filter(s => s.department === deptFilter);
        }
        if (searchTerm) {
          const searchVal = searchTerm.toLowerCase();
          filtered = filtered.filter(
            s =>
              s.fullName.toLowerCase().includes(searchVal) ||
              s.staffId.toLowerCase().includes(searchVal) ||
              s.email.toLowerCase().includes(searchVal) ||
              s.designation.toLowerCase().includes(searchVal)
          );
        }
        setStaff(filtered);
      }
    } catch (error) {
      console.error('Error fetching staff database:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [isOffline, deptFilter, searchTerm]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Add Staff Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validations
    if (!formData.staffId.trim() || !formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.designation.trim() || !formData.joiningDate) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      if (!isOffline) {
        await api.post('/staff', formData);
      } else {
        const localStaff = getLocalData('mock_staff');
        const exists = localStaff.some(s => s.staffId.toLowerCase() === formData.staffId.toLowerCase() || s.email.toLowerCase() === formData.email.toLowerCase());
        if (exists) {
          setFormError('Staff with this ID or Email already exists in records.');
          return;
        }

        const newStaff: StaffMember = {
          ...formData,
          _id: `s_${Date.now()}`
        };

        localStaff.push(newStaff);
        saveLocalData('mock_staff', localStaff);
        logOfflineActivity('Add Staff Record', `Added staff record for ${newStaff.fullName}`);
      }

      setIsAddOpen(false);
      // Reset
      setFormData({
        staffId: '',
        fullName: '',
        email: '',
        phone: '',
        designation: '',
        department: 'Administration',
        joiningDate: '',
        status: 'Active'
      });
      fetchStaff();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error creating staff profile.');
    }
  };

  // Open Edit Modal
  const openEditModal = (member: StaffMember) => {
    setSelectedStaff(member);
    setFormData({
      staffId: member.staffId,
      fullName: member.fullName,
      email: member.email,
      phone: member.phone,
      designation: member.designation,
      department: member.department,
      joiningDate: member.joiningDate.split('T')[0],
      status: member.status
    });
    setIsEditOpen(true);
  };

  // Edit Staff Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!selectedStaff) return;

    try {
      if (!isOffline) {
        await api.put(`/staff/${selectedStaff._id}`, formData);
      } else {
        const localStaff = getLocalData('mock_staff');
        const updated = localStaff.map(s => 
          s._id === selectedStaff._id ? { ...s, ...formData } : s
        );
        saveLocalData('mock_staff', updated);
        logOfflineActivity('Update Staff Record', `Modified details of staff member: ${selectedStaff.fullName}`);
      }

      setIsEditOpen(false);
      setSelectedStaff(null);
      fetchStaff();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error updating staff profile.');
    }
  };

  // Delete Staff member
  const handleDeleteStaff = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete staff member: ${name}?`)) return;

    try {
      if (!isOffline) {
        await api.delete(`/staff/${id}`);
      } else {
        const localStaff = getLocalData('mock_staff');
        const filtered = localStaff.filter(s => s._id !== id);
        saveLocalData('mock_staff', filtered);
        logOfflineActivity('Delete Staff Record', `Deleted staff record for ${name}`);
      }
      fetchStaff();
    } catch (error) {
      alert('Connection or permission error while deleting staff profile.');
    }
  };

  const isEditor = user && ['Admin', 'IT Officer', 'Registrar'].includes(user.role);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest font-mono">
            Human Resources Section
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 tracking-wide mt-1">
            Registrar & Court Staff Database
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 font-sans">
            Add, update, or search designations and official department clearances.
          </p>
        </div>
        {isEditor && (
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs uppercase tracking-wide transition-all shadow-lg hover:shadow-amber-500/10 self-start md:self-auto"
          >
            <Plus className="w-4 h-4 text-slate-950 stroke-[3px]" />
            <span>Add Staff Record</span>
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="glass-panel p-4 flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Employee Name, Staff ID, Designation..."
            className="w-full pl-10 glass-input text-xs"
          />
        </div>

        {/* Department Filter */}
        <div className="flex w-full md:w-auto items-center space-x-3">
          <div className="flex items-center space-x-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-amber-500 shrink-0" />
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="glass-input text-xs py-2 w-full md:w-48"
            >
              <option value="">All Departments</option>
              <option value="Administration">Administration</option>
              <option value="Finance">Finance</option>
              <option value="HR">HR</option>
              <option value="Record Management">Record Management</option>
              <option value="IT/System Section">IT/System Section</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Grid */}
      <Table
        headers={['Staff ID', 'Employee Profile', 'Clearance Dept', 'Employment Details', 'Joining Date', 'Status', 'Actions']}
        loading={loading}
        rowCount={staff.length}
        emptyMessage="No staff profiles match filters."
      >
        {staff.map((m) => (
          <tr key={m._id} className="hover:bg-court-900/40 border-b border-court-800/40 text-slate-300">
            <td className="px-6 py-4.5 font-mono font-bold text-amber-500 text-[11px] whitespace-nowrap">
              {m.staffId}
            </td>
            <td className="px-6 py-4.5">
              <div className="text-xs font-bold text-slate-100">{m.fullName}</div>
              <div className="text-[10px] text-amber-500 flex items-center mt-0.5">
                <Briefcase className="w-3 h-3 mr-1 text-slate-500" />
                <span>{m.designation}</span>
              </div>
            </td>
            <td className="px-6 py-4.5">
              <span className="flex items-center space-x-1.5 text-xs text-slate-300">
                <Landmark className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{m.department}</span>
              </span>
            </td>
            <td className="px-6 py-4.5 text-slate-400">
              <div className="flex items-center space-x-1">
                <Mail className="w-3 h-3 text-slate-500" />
                <span>{m.email}</span>
              </div>
              <div className="flex items-center space-x-1 mt-1 text-[10px]">
                <Phone className="w-3 h-3 text-slate-500" />
                <span>{m.phone}</span>
              </div>
            </td>
            <td className="px-6 py-4.5 font-mono text-slate-400 whitespace-nowrap">
              <div className="flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>{new Date(m.joiningDate).toLocaleDateString()}</span>
              </div>
            </td>
            <td className="px-6 py-4.5 whitespace-nowrap">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                m.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                m.status === 'Suspended' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                'bg-slate-500/10 text-slate-400 border-slate-500/20'
              }`}>
                {m.status}
              </span>
            </td>
            <td className="px-6 py-4.5 whitespace-nowrap">
              {isEditor ? (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => openEditModal(m)}
                    className="p-1.5 rounded bg-court-900 border border-court-800 hover:border-blue-500/40 text-slate-300 hover:text-blue-450 transition-colors"
                    title="Modify Record"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  {user && ['Admin', 'IT Officer'].includes(user.role) && (
                    <button
                      onClick={() => handleDeleteStaff(m._id, m.fullName)}
                      className="p-1.5 rounded bg-red-950/20 border border-red-900/30 hover:border-red-500/40 text-red-400 hover:text-red-300 transition-colors"
                      title="Purge Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <span className="text-[10px] text-slate-600 italic">Read-Only</span>
              )}
            </td>
          </tr>
        ))}
      </Table>

      {/* --- ADD STAFF RECORD MODAL --- */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create Staff Profile Record" size="lg">
        {formError && (
          <div className="mb-5 p-3 rounded-lg bg-red-950/20 border border-red-900/50 text-xs text-red-400 animate-pulse">
            {formError}
          </div>
        )}
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Staff ID *</label>
              <input
                type="text"
                name="staffId"
                value={formData.staffId}
                onChange={handleInputChange}
                placeholder="e.g. HCPS-106"
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name *</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="Employee full name"
                className="w-full glass-input text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Official Designation *</label>
              <input
                type="text"
                name="designation"
                value={formData.designation}
                onChange={handleInputChange}
                placeholder="e.g. Registrar, Section Officer"
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department Assignment</label>
              <select name="department" value={formData.department} onChange={handleInputChange} className="w-full glass-input text-xs">
                <option value="Administration">Administration</option>
                <option value="Finance">Finance</option>
                <option value="HR">HR</option>
                <option value="Record Management">Record Management</option>
                <option value="IT/System Section">IT/System Section</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="email@highcourt.gov.np"
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone Number *</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="+977-98XXXXXXXX"
                className="w-full glass-input text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Joining Date *</label>
              <input
                type="date"
                name="joiningDate"
                value={formData.joiningDate}
                onChange={handleInputChange}
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Status</label>
              <select name="status" value={formData.status} onChange={handleInputChange} className="w-full glass-input text-xs">
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-court-800">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-4 py-2 border border-court-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold uppercase tracking-wide"
            >
              Create Staff Profile
            </button>
          </div>
        </form>
      </Modal>

      {/* --- EDIT STAFF RECORD MODAL --- */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Update Staff Profile Record" size="lg">
        {formError && (
          <div className="mb-5 p-3 rounded-lg bg-red-950/20 border border-red-900/50 text-xs text-red-400">
            {formError}
          </div>
        )}
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Designation</label>
              <input
                type="text"
                name="designation"
                value={formData.designation}
                onChange={handleInputChange}
                className="w-full glass-input text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department Assignment</label>
              <select name="department" value={formData.department} onChange={handleInputChange} className="w-full glass-input text-xs">
                <option value="Administration">Administration</option>
                <option value="Finance">Finance</option>
                <option value="HR">HR</option>
                <option value="Record Management">Record Management</option>
                <option value="IT/System Section">IT/System Section</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full glass-input text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Joining Date</label>
              <input
                type="date"
                name="joiningDate"
                value={formData.joiningDate}
                onChange={handleInputChange}
                className="w-full glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Status</label>
              <select name="status" value={formData.status} onChange={handleInputChange} className="w-full glass-input text-xs">
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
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
              Save Record Modifications
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

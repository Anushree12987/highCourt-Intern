import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

// Create Axios Instance
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hc_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Check if Server is Online
export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    await axios.get(`${API_URL}/health`, { timeout: 1500 });
    return true;
  } catch (error) {
    return false;
  }
};

// ----------------------------------------------------
// LOCAL STORAGE MOCK SYSTEM (For offline demo fallback)
// ----------------------------------------------------

const initMockDB = () => {
  if (!localStorage.getItem('mock_users')) {
    localStorage.setItem('mock_users', JSON.stringify([
      { id: '1', username: 'admin', fullName: 'Dipendra Bahadur Karki', role: 'Admin', department: 'Administration', email: 'admin@patan.highcourt.gov.np' },
      { id: '2', username: 'itofficer', fullName: 'Niranjan Bhattarai', role: 'IT Officer', department: 'IT/System Section', email: 'it.officer@patan.highcourt.gov.np' },
      { id: '3', username: 'registrar', fullName: 'Bishnu Devkota', role: 'Registrar', department: 'Administration', email: 'registrar@patan.highcourt.gov.np' },
      { id: '4', username: 'staff', fullName: 'Sabina Katwal', role: 'Staff', department: 'Record Management', email: 'staff.user@patan.highcourt.gov.np' },
      { id: '5', username: 'intern', fullName: 'Anushree Gami', role: 'Frontend Developer Intern', department: 'IT/System Section', email: 'intern.dev@patan.highcourt.gov.np' }
    ]));
  }

  if (!localStorage.getItem('mock_cases')) {
    localStorage.setItem('mock_cases', JSON.stringify([
      {
        _id: 'c1',
        caseId: 'HC-080-CV-0412',
        plaintiff: 'Ram Bahadur Thapa',
        defendant: 'Nepal Electricity Authority',
        caseType: 'Civil',
        hearingDate: '2026-06-15',
        status: 'Pending',
        assignedJudge: 'Hon. Hari Prasad Phuyal',
        description: 'Dispute over high-voltage transmission lines passing over residential land in Lalitpur.',
        filingDate: '2026-04-01',
        documents: [{ title: 'Writ Petition Copy', url: '#', uploadedAt: '2026-04-01' }]
      },
      {
        _id: 'c2',
        caseId: 'HC-080-CR-1102',
        plaintiff: 'Government of Nepal (District Attorney)',
        defendant: 'Shyam Sundar KC',
        caseType: 'Criminal',
        hearingDate: '2026-05-30',
        status: 'Hearing Scheduled',
        assignedJudge: 'Hon. Sapana Pradhan Malla',
        description: 'State prosecution for financial fraud and money laundering in cooperative banking.',
        filingDate: '2026-04-12',
        documents: [
          { title: 'Chargesheet Document', url: '#', uploadedAt: '2026-04-12' },
          { title: 'Forensic Audit Report', url: '#', uploadedAt: '2026-04-14' }
        ]
      },
      {
        _id: 'c3',
        caseId: 'HC-080-WP-0091',
        plaintiff: 'Advocate Anita Shrestha',
        defendant: 'Ministry of Finance & Tax Department',
        caseType: 'Writ',
        hearingDate: '2026-04-10',
        status: 'Resolved',
        assignedJudge: 'Hon. Bishwambhar Prasad Shrestha',
        description: 'Public interest litigation seeking tax exemptions on imported cancer medicines.',
        filingDate: '2026-03-20',
        documents: [{ title: 'Final Verdict Document', url: '#', uploadedAt: '2026-04-10' }]
      },
      {
        _id: 'c4',
        caseId: 'HC-080-AP-0125',
        plaintiff: 'Niraj Shrestha',
        defendant: 'Lalitpur Metropolitan City',
        caseType: 'Appeals',
        hearingDate: '2026-06-02',
        status: 'Under Review',
        assignedJudge: 'Hon. Prakash Kumar Shrestha',
        description: 'Appeal regarding building code violation penalties imposed by municipal authority.',
        filingDate: '2026-04-20',
        documents: []
      }
    ]));
  }

  if (!localStorage.getItem('mock_staff')) {
    localStorage.setItem('mock_staff', JSON.stringify([
      { _id: 's1', staffId: 'HCPS-101', fullName: 'Bishnu Devkota', email: 'devkota.bishnu@highcourt.gov.np', phone: '+977-9851023456', designation: 'Registrar', department: 'Administration', joiningDate: '2020-01-15', status: 'Active' },
      { _id: 's2', staffId: 'HCPS-102', fullName: 'Sabina Katwal', email: 'katwal.sabina@highcourt.gov.np', phone: '+977-9841876543', designation: 'Senior Accounts Officer', department: 'Finance', joiningDate: '2022-03-10', status: 'Active' },
      { _id: 's3', staffId: 'HCPS-103', fullName: 'Niranjan Bhattarai', email: 'bhattarai.niranjan@highcourt.gov.np', phone: '+977-9851122334', designation: 'IT Section Chief', department: 'IT/System Section', joiningDate: '2021-08-01', status: 'Active' },
      { _id: 's4', staffId: 'HCPS-104', fullName: 'Ramesh Adhikari', email: 'adhikari.ramesh@highcourt.gov.np', phone: '+977-9841334455', designation: 'Senior Record Officer', department: 'Record Management', joiningDate: '2019-11-20', status: 'Active' },
      { _id: 's5', staffId: 'HCPS-105', fullName: 'Gita Rimal', email: 'rimal.gita@highcourt.gov.np', phone: '+977-9801122334', designation: 'HR Coordinator', department: 'HR', joiningDate: '2023-05-01', status: 'Active' }
    ]));
  }

  if (!localStorage.getItem('mock_notifications')) {
    localStorage.setItem('mock_notifications', JSON.stringify([
      { _id: 'n1', title: 'Deadline: Writ File Compilation', message: 'All staff must compile writ files filed prior to 2082 B.S. by the end of this month for audit.', type: 'Deadline', targetRole: 'Staff', sender: 'Registrar - Bishnu Devkota', createdAt: new Date().toISOString() },
      { _id: 'n2', title: 'Scheduled System Maintenance', message: 'High Court Patan Server and Case Portal will be offline for security updates this Saturday from 10 PM to Sunday 2 AM.', type: 'System Update', targetRole: 'All', sender: 'IT Section Chief', createdAt: new Date().toISOString() },
      { _id: 'n3', title: 'Registrar Board Meeting Scheduled', message: 'Weekly administrative board review scheduled in Court Room 4 on Sunday at 10 AM. Agenda: Digitization Audit.', type: 'Meeting Alert', targetRole: 'Registrar', sender: 'Registrar Office', createdAt: new Date().toISOString() },
      { _id: 'n4', title: 'Court Portal Security Enforcement', message: 'Strict role-based login is active. Under no circumstances should developer passwords or test accounts be shared outside authorized sections.', type: 'Announcement', targetRole: 'All', sender: 'IT Department', createdAt: new Date().toISOString() }
    ]));
  }

  if (!localStorage.getItem('mock_meetings')) {
    localStorage.setItem('mock_meetings', JSON.stringify([
      {
        _id: 'm1',
        title: 'High Court Case & Staff Portal Review',
        date: '2026-05-24',
        time: '10:00 AM',
        agenda: 'Review of the newly built React-Express dashboard portal and internship reporting tools.',
        attendees: ['Dipendra Bahadur Karki', 'Bishnu Devkota', 'Niranjan Bhattarai', 'Anushree Gami'],
        status: 'Scheduled',
        hostedBy: 'IT Section Chief'
      },
      {
        _id: 'm2',
        title: 'Case Backlog & Digitization Planning',
        date: '2026-05-20',
        time: '02:00 PM',
        agenda: 'Formulate workflow to digitalize files from Year 2080. Check MongoDB document limits and PDF compression options.',
        minutes: 'The board approved high-density PDF compression standards. Niranjan Bhattarai briefed that the Express backend is structured to support attachments up to 10MB.',
        attendees: ['Bishnu Devkota', 'Sabina Katwal', 'Niranjan Bhattarai'],
        status: 'Completed',
        hostedBy: 'Registrar'
      }
    ]));
  }

  if (!localStorage.getItem('mock_reports')) {
    localStorage.setItem('mock_reports', JSON.stringify([
      {
        _id: 'r1',
        title: 'Internship Activity Log - Week 4',
        description: 'This report compiles the work completed by the Frontend Developer Intern (Anushree Gami) during Sprint 3, covering React context implementation and integration with JWT authentication endpoints.',
        reportType: 'Internship Activity Log',
        generatedBy: 'Anushree Gami',
        createdAt: '2026-05-18T10:00:00.000Z',
        data: {
          tasksCompleted: [
            'JWT local storage persistence',
            'Created reusable Table component with sorting',
            'Configured Axios interceptors for error handling'
          ],
          hoursLogged: 40,
          feedback: 'Satisfactory progress. Approved by Supervisor Niranjan Bhattarai.'
        }
      },
      {
        _id: 'r2',
        title: 'Quarterly Judicial Performance Audit',
        description: 'A summary audit analyzing case filing, hearings, and dispositions for Q1 2026. Highlighted an increase in writ petition disposals.',
        reportType: 'Case Status Audit',
        generatedBy: 'Bishnu Devkota',
        createdAt: '2026-04-30T10:00:00.000Z',
        data: {
          filedCases: 145,
          disposedCases: 98,
          disposalRate: '67.5%',
          backlogRemaining: 230
        }
      }
    ]));
  }

  if (!localStorage.getItem('mock_logs')) {
    localStorage.setItem('mock_logs', JSON.stringify([
      { username: 'System', role: 'Admin', action: 'System Boot', details: 'High Court Patan Administrative Management API boot complete.', createdAt: new Date().toISOString() }
    ]));
  }
};

initMockDB();

// Helper to get local data
export const getLocalData = (key: string): any[] => {
  return JSON.parse(localStorage.getItem(key) || '[]');
};

// Helper to save local data
export const saveLocalData = (key: string, data: any[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Log offline activity
export const logOfflineActivity = (action: string, details: string) => {
  const userStr = localStorage.getItem('hc_user');
  const user = userStr ? JSON.parse(userStr) : { username: 'Guest', role: 'Staff' };
  const logs = getLocalData('mock_logs');
  logs.unshift({
    username: user.username,
    role: user.role,
    action,
    details,
    createdAt: new Date().toISOString()
  });
  saveLocalData('mock_logs', logs.slice(0, 50));
};

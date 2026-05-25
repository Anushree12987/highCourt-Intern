import User from '../models/User.js';
import Case from '../models/Case.js';
import Staff from '../models/Staff.js';
import Notification from '../models/Notification.js';
import Meeting from '../models/Meeting.js';
import Report from '../models/Report.js';
import ActivityLog from '../models/ActivityLog.js';

export const seedDatabase = async () => {
  try {
    // 1. Seed Users (if none exist)
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding initial system users...');
      
      const usersToCreate = [
        {
          username: 'admin',
          email: 'admin@patan.highcourt.gov.np',
          password: 'admin123', // Will be hashed in pre-save middleware
          role: 'Admin',
          fullName: 'Dipendra Bahadur Karki',
          department: 'Administration'
        },
        {
          username: 'itofficer',
          email: 'it.officer@patan.highcourt.gov.np',
          password: 'it1234',
          role: 'IT Officer',
          fullName: 'Niranjan Bhattarai',
          department: 'IT/System Section'
        },
        {
          username: 'registrar',
          email: 'registrar@patan.highcourt.gov.np',
          password: 'reg1234',
          role: 'Registrar',
          fullName: 'Bishnu Devkota',
          department: 'Administration'
        },
        {
          username: 'staff',
          email: 'staff.user@patan.highcourt.gov.np',
          password: 'staff123',
          role: 'Staff',
          fullName: 'Sab sabina Katwal',
          department: 'Record Management'
        },
        {
          username: 'intern',
          email: 'intern.dev@patan.highcourt.gov.np',
          password: 'intern123',
          role: 'Frontend Developer Intern',
          fullName: 'Anushree Gami',
          department: 'IT/System Section'
        }
      ];

      for (const userData of usersToCreate) {
        await User.create(userData);
      }
      console.log('System users seeded successfully.');
    }

    // Get an admin user for referencing
    const adminUser = await User.findOne({ role: 'Admin' });

    // 2. Seed Cases (if none exist)
    const caseCount = await Case.countDocuments();
    if (caseCount === 0) {
      console.log('Seeding sample cases...');
      const sampleCases = [
        {
          caseId: 'HC-080-CV-0412',
          plaintiff: 'Ram Bahadur Thapa',
          defendant: 'Nepal Electricity Authority',
          caseType: 'Civil',
          hearingDate: new Date('2026-06-15'),
          status: 'Pending',
          assignedJudge: 'Hon. Hari Prasad Phuyal',
          description: 'Dispute over high-voltage transmission lines passing over residential land in Lalitpur.',
          createdBy: adminUser?._id,
          documents: [
            { title: 'Writ Petition Copy', url: 'https://example.com/docs/petition-0412.pdf' }
          ]
        },
        {
          caseId: 'HC-080-CR-1102',
          plaintiff: 'Government of Nepal (District Attorney)',
          defendant: 'Shyam Sundar KC',
          caseType: 'Criminal',
          hearingDate: new Date('2026-05-30'),
          status: 'Hearing Scheduled',
          assignedJudge: 'Hon. Sapana Pradhan Malla',
          description: 'State prosecution for financial fraud and money laundering in cooperative banking.',
          createdBy: adminUser?._id,
          documents: [
            { title: 'Chargesheet Document', url: 'https://example.com/docs/chargesheet-1102.pdf' },
            { title: 'Forensic Audit Report', url: 'https://example.com/docs/audit-1102.pdf' }
          ]
        },
        {
          caseId: 'HC-080-WP-0091',
          plaintiff: 'Advocate Anita Shrestha',
          defendant: 'Ministry of Finance & Tax Department',
          caseType: 'Writ',
          hearingDate: new Date('2026-04-10'),
          status: 'Resolved',
          assignedJudge: 'Hon. Bishwambhar Prasad Shrestha',
          description: 'Public interest litigation seeking tax exemptions on imported cancer medicines.',
          createdBy: adminUser?._id,
          documents: [
            { title: 'Final Verdict Document', url: 'https://example.com/docs/verdict-0091.pdf' }
          ]
        },
        {
          caseId: 'HC-080-AP-0125',
          plaintiff: 'Niraj Shrestha',
          defendant: 'Lalitpur Metropolitan City',
          caseType: 'Appeals',
          hearingDate: new Date('2026-06-02'),
          status: 'Under Review',
          assignedJudge: 'Hon. Prakash Kumar Shrestha',
          description: 'Appeal regarding building code violation penalties imposed by municipal authority.',
          createdBy: adminUser?._id,
          documents: []
        }
      ];

      await Case.insertMany(sampleCases);
      console.log('Sample cases seeded.');
    }

    // 3. Seed Staff (if none exist)
    const staffCount = await Staff.countDocuments();
    if (staffCount === 0) {
      console.log('Seeding court staff database...');
      const sampleStaff = [
        {
          staffId: 'HCPS-101',
          fullName: 'Bishnu Devkota',
          email: 'devkota.bishnu@highcourt.gov.np',
          phone: '+977-9851023456',
          designation: 'Registrar',
          department: 'Administration',
          joiningDate: new Date('2020-01-15'),
          status: 'Active'
        },
        {
          staffId: 'HCPS-102',
          fullName: 'Sabina Katwal',
          email: 'katwal.sabina@highcourt.gov.np',
          phone: '+977-9841876543',
          designation: 'Senior Accounts Officer',
          department: 'Finance',
          joiningDate: new Date('2022-03-10'),
          status: 'Active'
        },
        {
          staffId: 'HCPS-103',
          fullName: 'Niranjan Bhattarai',
          email: 'bhattarai.niranjan@highcourt.gov.np',
          phone: '+977-9851122334',
          designation: 'IT Section Chief',
          department: 'IT/System Section',
          joiningDate: new Date('2021-08-01'),
          status: 'Active'
        },
        {
          staffId: 'HCPS-104',
          fullName: 'Ramesh Adhikari',
          email: 'adhikari.ramesh@highcourt.gov.np',
          phone: '+977-9841334455',
          designation: 'Senior Record Officer',
          department: 'Record Management',
          joiningDate: new Date('2019-11-20'),
          status: 'Active'
        },
        {
          staffId: 'HCPS-105',
          fullName: 'Gita Rimal',
          email: 'rimal.gita@highcourt.gov.np',
          phone: '+977-9801122334',
          designation: 'HR Coordinator',
          department: 'HR',
          joiningDate: new Date('2023-05-01'),
          status: 'Active'
        }
      ];

      await Staff.insertMany(sampleStaff);
      console.log('Staff records seeded.');
    }

    // 4. Seed Notifications (if none exist)
    const notificationCount = await Notification.countDocuments();
    if (notificationCount === 0) {
      console.log('Seeding notifications...');
      const sampleNotifications = [
        {
          title: 'Deadline: Writ File Compilation',
          message: 'All staff must compile writ files filed prior to 2082 B.S. by the end of this month for audit.',
          type: 'Deadline',
          targetRole: 'Staff',
          sender: 'Registrar - Bishnu Devkota'
        },
        {
          title: 'Scheduled System Maintenance',
          message: 'High Court Patan Server and Case Portal will be offline for security updates this Saturday from 10 PM to Sunday 2 AM.',
          type: 'System Update',
          targetRole: 'All',
          sender: 'IT Section Chief'
        },
        {
          title: 'Registrar Board Meeting Scheduled',
          message: 'Weekly administrative board review scheduled in Court Room 4 on Sunday at 10 AM. Agenda: Digitization Audit.',
          type: 'Meeting Alert',
          targetRole: 'Registrar',
          sender: 'Registrar Office'
        },
        {
          title: 'Court Portal Security Enforcement',
          message: 'Strict role-based login is active. Under no circumstances should developer passwords or test accounts be shared outside authorized sections.',
          type: 'Announcement',
          targetRole: 'All',
          sender: 'IT Department'
        }
      ];

      await Notification.insertMany(sampleNotifications);
      console.log('Notifications seeded.');
    }

    // 5. Seed Meetings (if none exist)
    const meetingCount = await Meeting.countDocuments();
    if (meetingCount === 0) {
      console.log('Seeding meetings minutes...');
      const sampleMeetings = [
        {
          title: 'High Court Case & Staff Portal Review',
          date: new Date('2026-05-24'),
          time: '10:00 AM',
          agenda: 'Review of the newly built React-Express dashboard portal and internship reporting tools.',
          attendees: ['Dipendra Bahadur Karki', 'Bishnu Devkota', 'Niranjan Bhattarai', 'Anushree Gami'],
          status: 'Scheduled',
          hostedBy: 'IT Section Chief'
        },
        {
          title: 'Case Backlog & Digitization Planning',
          date: new Date('2026-05-20'),
          time: '02:00 PM',
          agenda: 'Formulate workflow to digitalize files from Year 2080. Check MongoDB document limits and PDF compression options.',
          minutes: 'The board approved high-density PDF compression standards. Niranjan Bhattarai briefed that the Express backend is structured to support attachments up to 10MB.',
          attendees: ['Bishnu Devkota', 'Sabina Katwal', 'Niranjan Bhattarai'],
          status: 'Completed',
          hostedBy: 'Registrar'
        }
      ];

      await Meeting.insertMany(sampleMeetings);
      console.log('Meetings records seeded.');
    }

    // 6. Seed Reports (if none exist)
    const reportCount = await Report.countDocuments();
    if (reportCount === 0) {
      console.log('Seeding default reports...');
      const sampleReports = [
        {
          title: 'Internship Activity Log - Week 4',
          description: 'This report compiles the work completed by the Frontend Developer Intern (Anushree Gami) during Sprint 3, covering React context implementation and integration with JWT authentication endpoints.',
          reportType: 'Internship Activity Log',
          generatedBy: 'Anushree Gami',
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
          title: 'Quarterly Judicial Performance Audit',
          description: 'A summary audit analyzing case filing, hearings, and dispositions for Q1 2026. Highlighted an increase in writ petition disposals.',
          reportType: 'Case Status Audit',
          generatedBy: 'Bishnu Devkota',
          data: {
            filedCases: 145,
            disposedCases: 98,
            disposalRate: '67.5%',
            backlogRemaining: 230
          }
        }
      ];

      await Report.insertMany(sampleReports);
      console.log('Reports seeded.');
    }

    // 7. Seed initial Activity Log
    const logCount = await ActivityLog.countDocuments();
    if (logCount === 0) {
      console.log('Seeding initial activity log...');
      await ActivityLog.create({
        username: 'System',
        role: 'Admin',
        action: 'System Boot',
        details: 'High Court Patan Administrative Management API boot complete. Database schema verification passed.'
      });
      console.log('Activity log seeded.');
    }

  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
};

import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  reportType: {
    type: String,
    required: true,
    enum: ['Weekly Progress', 'Case Status Audit', 'Staff Productivity', 'Internship Activity Log', 'Monthly Administrative Summary'],
    default: 'Weekly Progress'
  },
  generatedBy: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String
  },
  data: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

const Report = mongoose.model('Report', reportSchema);
export default Report;

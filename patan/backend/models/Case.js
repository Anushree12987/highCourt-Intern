import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

const caseSchema = new mongoose.Schema({
  caseId: {
    type: String,
    required: [true, 'Please provide a Case ID (e.g. 079-DF-0012)'],
    unique: true,
    trim: true
  },
  plaintiff: {
    type: String,
    required: [true, 'Please provide the Plaintiff name']
  },
  defendant: {
    type: String,
    required: [true, 'Please provide the Defendant name']
  },
  caseType: {
    type: String,
    required: true,
    enum: ['Civil', 'Criminal', 'Writ', 'Appeals', 'Constitutional'],
    default: 'Civil'
  },
  hearingDate: {
    type: Date,
    required: [true, 'Please provide a hearing date']
  },
  status: {
    type: String,
    required: true,
    enum: ['Pending', 'Hearing Scheduled', 'Resolved', 'Adjourned', 'Under Review'],
    default: 'Pending'
  },
  assignedJudge: {
    type: String,
    required: [true, 'Please assign a judge']
  },
  description: {
    type: String,
    default: 'No case summary provided.'
  },
  filingDate: {
    type: Date,
    default: Date.now
  },
  documents: [documentSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

const Case = mongoose.model('Case', caseSchema);
export default Case;

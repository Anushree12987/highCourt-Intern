import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema({
  staffId: {
    type: String,
    required: [true, 'Please provide a Staff ID (e.g. HCPS-012)'],
    unique: true,
    trim: true
  },
  fullName: {
    type: String,
    required: [true, 'Please provide the full name']
  },
  email: {
    type: String,
    required: [true, 'Please provide the email address'],
    unique: true,
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Please provide the phone number']
  },
  designation: {
    type: String,
    required: [true, 'Please provide the designation (e.g. Registrar, Section Officer)']
  },
  department: {
    type: String,
    required: true,
    enum: ['Administration', 'Finance', 'HR', 'Record Management', 'IT/System Section'],
    default: 'Administration'
  },
  joiningDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Suspended', 'Retired'],
    default: 'Active'
  }
}, {
  timestamps: true
});

const Staff = mongoose.model('Staff', staffSchema);
export default Staff;

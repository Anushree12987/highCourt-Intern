import Staff from '../models/Staff.js';
import ActivityLog from '../models/ActivityLog.js';

// @desc    Get all staff
// @route   GET /api/staff
// @access  Private
export const getStaff = async (req, res) => {
  const { department, search } = req.query;
  const queryObject = {};

  if (department) queryObject.department = department;
  if (search) {
    queryObject.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { staffId: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { designation: { $regex: search, $options: 'i' } }
    ];
  }

  try {
    const staffList = await Staff.find(queryObject).sort({ fullName: 1 });
    res.json(staffList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single staff member by ID
// @route   GET /api/staff/:id
// @access  Private
export const getStaffById = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new staff member
// @route   POST /api/staff
// @access  Private/Admin
export const createStaff = async (req, res) => {
  const { staffId, fullName, email, phone, designation, department, joiningDate, status } = req.body;

  try {
    const staffExists = await Staff.findOne({ $or: [{ staffId }, { email }] });
    if (staffExists) {
      return res.status(400).json({ message: 'Staff with this ID or Email already exists' });
    }

    const newStaff = await Staff.create({
      staffId,
      fullName,
      email,
      phone,
      designation,
      department,
      joiningDate,
      status
    });

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Create Staff',
      details: `Added new staff member: ${fullName} (${designation} - ${department})`
    });

    res.status(201).json(newStaff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update staff details
// @route   PUT /api/staff/:id
// @access  Private/Admin
export const updateStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    const updatedStaff = await Staff.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Update Staff',
      details: `Updated details for staff member: ${staff.fullName}`
    });

    res.json(updatedStaff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete staff member
// @route   DELETE /api/staff/:id
// @access  Private/Admin
export const deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    await Staff.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Delete Staff',
      details: `Deleted staff member record for: ${staff.fullName}`
    });

    res.json({ message: 'Staff member record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

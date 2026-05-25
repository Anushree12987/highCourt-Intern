import Meeting from '../models/Meeting.js';
import ActivityLog from '../models/ActivityLog.js';

// @desc    Get all meetings
// @route   GET /api/meetings
// @access  Private
export const getMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({}).sort({ date: -1 });
    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a meeting schedule
// @route   POST /api/meetings
// @access  Private
export const createMeeting = async (req, res) => {
  const { title, date, time, agenda, attendees } = req.body;

  try {
    const newMeeting = await Meeting.create({
      title,
      date,
      time,
      agenda,
      attendees,
      hostedBy: req.user.fullName || req.user.username
    });

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Schedule Meeting',
      details: `Scheduled new meeting: ${title} on ${date}`
    });

    res.status(201).json(newMeeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update meeting details and minutes
// @route   PUT /api/meetings/:id
// @access  Private
export const updateMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const updatedMeeting = await Meeting.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Update Meeting',
      details: `Compiled minutes/updated meeting: ${meeting.title}`
    });

    res.json(updatedMeeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a meeting
// @route   DELETE /api/meetings/:id
// @access  Private/Admin
export const deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    await Meeting.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Delete Meeting',
      details: `Deleted meeting schedule: ${meeting.title}`
    });

    res.json({ message: 'Meeting deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const courseOfferingService = require('../services/courseOfferingService');

const getAllCourseOfferings = async (req, res) => {
  try {
    const courseOfferings = await courseOfferingService.getAllCourseOfferings();
    res.status(200).json(courseOfferings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const archiveCourseOffering = async (req, res) => {
  const id = req.params.id
  try {
    const response = await courseOfferingService.archiveCourseOffering(id);
    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getAllCourseOfferings,
  archiveCourseOffering,
};
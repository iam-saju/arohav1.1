const express = require("express");
const router = express.Router();
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const { isDemoMode } = require("../config/runtime");
const {
  findDoctorByUserId,
  findUserById,
  listPatientsByDoctor,
} = require("../config/demoStore");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const User = require("../models/User");

function toAvatar(name) {
  return (name || "DR")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function withDoctorPrefix(name) {
  if (!name) {
    return "Doctor";
  }

  return /^dr\.?\s/i.test(name) ? name : `Dr. ${name}`;
}

router.get("/doctor/me", authMiddleware, roleMiddleware("DOCTOR"), async (req, res) => {
  try {
    if (isDemoMode()) {
      const user = findUserById(req.user.id);
      const doctor = findDoctorByUserId(req.user.id);

      if (!user || !doctor) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      return res.json({
        id: doctor.doctorId,
        userId: req.user.id,
        name: withDoctorPrefix(doctor.name || user.name),
        email: user.email,
        role: "DOCTOR",
        avatar: doctor.avatar || toAvatar(doctor.name || user.name),
        specialty: doctor.specialty,
        department: doctor.department,
        qualification: doctor.qualification,
        experience: doctor.experience,
        licenseNo: doctor.licenseNo,
        consultFee: doctor.consultFee,
        rating: doctor.rating ?? 0,
        schedule: doctor.schedule,
        phone: doctor.phone,
      });
    }

    const user = await User.findById(req.user.id).lean();
    const doctor = await Doctor.findOne({ userId: req.user.id }).lean();

    if (!user || !doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    res.json({
      id: doctor.doctorId,
      userId: req.user.id,
      name: withDoctorPrefix(doctor.name || user.name),
      email: user.email,
      role: "DOCTOR",
      avatar: doctor.avatar || toAvatar(doctor.name || user.name),
      specialty: doctor.specialty,
      department: doctor.department,
      qualification: doctor.qualification,
      experience: doctor.experience,
      licenseNo: doctor.licenseNo,
      consultFee: doctor.consultFee,
      rating: doctor.rating ?? 0,
      schedule: doctor.schedule,
      phone: doctor.phone,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/doctors/:doctorId/patients", async (req, res) => {
  try {
    const doctorId = req.params.doctorId;

    const patients = isDemoMode()
      ? listPatientsByDoctor(doctorId)
      : await Patient.find({
          $or: [
            { doctorAssigned: doctorId },
            { assignedDoctor: doctorId },
          ],
        });

    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

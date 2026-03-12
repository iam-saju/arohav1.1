const Patient = require("../models/Patient");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { isDemoMode } = require("../config/runtime");
const {
  createPatient: createPatientInDemoStore,
  createUser: createUserInDemoStore,
  deletePatient: deletePatientFromDemoStore,
  findPatientByUserId,
  findUserByEmail,
  listPatients,
  updatePatient: updatePatientInDemoStore,
} = require("../config/demoStore");

// Get all patients
exports.getPatients = async (req, res) => {
  try {
    const patients = isDemoMode()
      ? listPatients()
      : await Patient.find().sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new patient
exports.createPatient = async (req, res) => {
  try {
    const patientData = req.body;
    
    // Check if user already exists (if email provided)
    if (patientData.email) {
      const existingUser = isDemoMode()
        ? findUserByEmail(patientData.email)
        : await User.findOne({ email: patientData.email });
      if (existingUser) {
        return res.status(400).json({ message: "A user with this email already exists" });
      }
    }

    // Create user account if password provided
    if (patientData.password) {
      const hashedPassword = await bcrypt.hash(patientData.password, 10);
      if (isDemoMode()) {
        createUserInDemoStore({
          name: patientData.name,
          email: patientData.email,
          password: hashedPassword,
          role: "PATIENT",
        });
      } else {
        await User.create({
          name: patientData.name,
          email: patientData.email,
          password: hashedPassword,
          role: "PATIENT"
        });
      }
    }

    // Create patient record
    // Note: Hybrid mapping to support both legacy and new frontend fields
    const newPatientPayload = {
      ...patientData,
      doctorAssigned: patientData.doctorAssigned || patientData.assignedDoctor,
      patientId: patientData.patientId || patientData.id || `P-${Date.now()}`
    };

    const savedPatient = isDemoMode()
      ? createPatientInDemoStore(newPatientPayload)
      : await new Patient(newPatientPayload).save();
    res.status(201).json(savedPatient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update patient
exports.updatePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedPatient = isDemoMode()
      ? updatePatientInDemoStore(id, req.body)
      : await Patient.findOneAndUpdate(
          { patientId: id },
          req.body,
          { new: true }
        );
    if (!updatedPatient) return res.status(404).json({ message: "Patient not found" });
    res.json(updatedPatient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete patient
exports.deletePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const patient = isDemoMode()
      ? deletePatientFromDemoStore(id)
      : await Patient.findOneAndDelete({ patientId: id });
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.json({ message: "Patient deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update patient status
exports.updatePatientStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updatedPatient = isDemoMode()
      ? updatePatientInDemoStore(id, { status })
      : await Patient.findOneAndUpdate(
          { patientId: id },
          { status },
          { new: true }
        );
    if (!updatedPatient) return res.status(404).json({ message: "Patient not found" });
    res.json(updatedPatient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getCurrentPatientProfile = async (req, res) => {
  try {
    const patient = isDemoMode()
      ? findPatientByUserId(req.user.id)
      : await Patient.findOne({ userId: req.user.id });

    if (!patient) {
      return res.status(404).json({ message: "Patient profile not found" });
    }

    res.json({
      id: patient.patientId,
      userId: req.user.id,
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
      dob: patient.dob,
      age: patient.age,
      gender: patient.gender,
      bloodGroup: patient.bloodGroup,
      address: patient.address,
      assignedDoctor: patient.assignedDoctor || patient.doctorAssigned || "",
      department: patient.department || "General",
      diagnosis: patient.diagnosis || "",
      status: patient.status || "Active",
      insurance: patient.insurance || "",
      insuranceId: patient.insuranceId || "",
      emergencyContact: patient.emergencyContact || "",
      weight: patient.weight || "",
      height: patient.height || "",
      bmi: patient.bmi || "",
      allergies: patient.allergies || [],
      avatar: patient.avatar || patient.name?.slice(0, 2)?.toUpperCase() || "PT",
      joinedDate: patient.registeredDate || patient.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

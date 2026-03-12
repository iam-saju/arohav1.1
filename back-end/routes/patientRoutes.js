const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { getPatients, createPatient, updatePatient, deletePatient, updatePatientStatus, getCurrentPatientProfile } = require("../controllers/patientController");

router.get("/me", authMiddleware, roleMiddleware("PATIENT"), getCurrentPatientProfile);
router.get("/", authMiddleware, getPatients);
router.post("/", authMiddleware, createPatient);
router.put("/:id", authMiddleware, updatePatient);
router.delete("/:id", authMiddleware, deletePatient);
router.patch("/:id/status", authMiddleware, updatePatientStatus);

module.exports = router;

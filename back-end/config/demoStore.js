const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const STORE_PATH = path.join(__dirname, "..", "data", "demo-db.json");
const LEGACY_TEST_EMAILS = new Set([
  "testadmin@aroha.com",
  "testdoctor@aroha.com",
  "testpatient@aroha.com",
]);

function createId(prefix) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function defaultState() {
  return {
    users: [],
    doctors: [],
    patients: [],
    notes: [],
    records: [],
  };
}

function ensureStoreFile() {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });

  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(defaultState(), null, 2));
  }
}

function writeStore(store) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function stripLegacySeedData(store) {
  store.users = store.users.filter((user) => !LEGACY_TEST_EMAILS.has(user.email));

  store.doctors = store.doctors.filter((doctor) => {
    return !LEGACY_TEST_EMAILS.has(doctor.email);
  });

  store.patients = store.patients.filter((patient) => {
    return !LEGACY_TEST_EMAILS.has(patient.email);
  });

  store.records = store.records.filter((record) => {
    return record.aiSummary !== "Demo record loaded from local JSON storage.";
  });
}

function readStore() {
  ensureStoreFile();

  let parsed = defaultState();

  try {
    parsed = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
  } catch {
    parsed = defaultState();
  }

  parsed.users = Array.isArray(parsed.users) ? parsed.users : [];
  parsed.doctors = Array.isArray(parsed.doctors) ? parsed.doctors : [];
  parsed.patients = Array.isArray(parsed.patients) ? parsed.patients : [];
  parsed.notes = Array.isArray(parsed.notes) ? parsed.notes : [];
  parsed.records = Array.isArray(parsed.records) ? parsed.records : [];

  stripLegacySeedData(parsed);
  writeStore(parsed);

  return parsed;
}

function updateStore(mutator) {
  const store = readStore();
  const nextStore = mutator(store) || store;
  writeStore(nextStore);
  return nextStore;
}

function withoutPassword(user) {
  if (!user) {
    return null;
  }

  const { password, ...safeUser } = user;
  return safeUser;
}

function initializeDemoStore() {
  readStore();
}

function findUserByEmail(email) {
  return readStore().users.find((user) => user.email === email) || null;
}

function findUserById(id) {
  return readStore().users.find((user) => user._id === id) || null;
}

function createUser(user) {
  const createdUser = {
    _id: createId("user"),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...user,
  };

  updateStore((store) => {
    store.users.push(createdUser);
    return store;
  });

  return createdUser;
}

function createDoctor(doctor) {
  const createdDoctor = {
    _id: createId("doctor"),
    doctorId: doctor.doctorId || `D-${Date.now()}`,
    rating: doctor.rating ?? 0,
    consultFee: doctor.consultFee ?? 0,
    experience: doctor.experience ?? 0,
    schedule: doctor.schedule || "Not set",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...doctor,
  };

  updateStore((store) => {
    store.doctors.push(createdDoctor);
    return store;
  });

  return createdDoctor;
}

function findDoctorByUserId(userId) {
  return readStore().doctors.find((doctor) => doctor.userId === userId) || null;
}

function listPatients() {
  return [...readStore().patients].sort((a, b) => {
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });
}

function createPatient(patient) {
  const createdPatient = {
    _id: createId("patient"),
    patientId: patient.patientId || `P-${Date.now()}`,
    registeredDate: patient.registeredDate || new Date().toISOString(),
    status: patient.status || "Active",
    doctorAssigned: patient.doctorAssigned || patient.assignedDoctor || "",
    assignedDoctor: patient.assignedDoctor || patient.doctorAssigned || "",
    allergies: Array.isArray(patient.allergies) ? patient.allergies : [],
    chronicDiseases: Array.isArray(patient.chronicDiseases) ? patient.chronicDiseases : [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...patient,
  };

  updateStore((store) => {
    store.patients.push(createdPatient);
    return store;
  });

  return createdPatient;
}

function findPatientByUserId(userId) {
  return readStore().patients.find((patient) => patient.userId === userId) || null;
}

function updatePatient(patientId, updates) {
  let updatedPatient = null;

  updateStore((store) => {
    store.patients = store.patients.map((patient) => {
      if (patient.patientId !== patientId) {
        return patient;
      }

      updatedPatient = {
        ...patient,
        ...updates,
        doctorAssigned: updates.doctorAssigned || updates.assignedDoctor || patient.doctorAssigned || "",
        assignedDoctor: updates.assignedDoctor || updates.doctorAssigned || patient.assignedDoctor || "",
        updatedAt: new Date().toISOString(),
      };

      return updatedPatient;
    });

    return store;
  });

  return updatedPatient;
}

function deletePatient(patientId) {
  let deletedPatient = null;

  updateStore((store) => {
    store.patients = store.patients.filter((patient) => {
      if (patient.patientId === patientId) {
        deletedPatient = patient;
        return false;
      }

      return true;
    });

    return store;
  });

  return deletedPatient;
}

function listPatientsByDoctor(doctorIdOrName) {
  return readStore().patients.filter((patient) => {
    return patient.doctorAssigned === doctorIdOrName || patient.assignedDoctor === doctorIdOrName;
  });
}

function listNotes() {
  return [...readStore().notes].sort((a, b) => {
    if (Boolean(b.pinned) !== Boolean(a.pinned)) {
      return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    }

    return new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0);
  });
}

function createNote(note) {
  const createdNote = {
    _id: createId("note"),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    date: note.date || new Date().toISOString(),
    pinned: Boolean(note.pinned),
    color: note.color || "#0ea5e9",
    ...note,
  };

  updateStore((store) => {
    store.notes.push(createdNote);
    return store;
  });

  return createdNote;
}

function updateNote(id, updates) {
  let updatedNote = null;

  updateStore((store) => {
    store.notes = store.notes.map((note) => {
      if (note._id !== id) {
        return note;
      }

      updatedNote = {
        ...note,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      return updatedNote;
    });

    return store;
  });

  return updatedNote;
}

function deleteNote(id) {
  let deletedNote = null;

  updateStore((store) => {
    store.notes = store.notes.filter((note) => {
      if (note._id === id) {
        deletedNote = note;
        return false;
      }

      return true;
    });

    return store;
  });

  return deletedNote;
}

function listRecordsByPatient(userId) {
  return [...readStore().records]
    .filter((record) => record.patientId === userId)
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
}

function createRecord(record) {
  const createdRecord = {
    _id: createId("record"),
    date: record.date || new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    attachments: record.attachments || [],
    tags: record.tags || [],
    icon: record.icon || "R",
    color: record.color || "#10b981",
    ...record,
  };

  updateStore((store) => {
    store.records.push(createdRecord);
    return store;
  });

  return createdRecord;
}

module.exports = {
  createDoctor,
  createNote,
  createPatient,
  createRecord,
  createUser,
  deleteNote,
  deletePatient,
  findDoctorByUserId,
  findPatientByUserId,
  findUserByEmail,
  findUserById,
  initializeDemoStore,
  listNotes,
  listPatients,
  listPatientsByDoctor,
  listRecordsByPatient,
  updateNote,
  updatePatient,
  withoutPassword,
};

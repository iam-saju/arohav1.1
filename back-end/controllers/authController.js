const User = require("../models/User");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { isDemoMode, jwtSecret } = require("../config/runtime");
const {
  createDoctor,
  createPatient,
  createUser,
  findUserByEmail,
  findUserById,
  withoutPassword,
} = require("../config/demoStore");

function toObjectId(userId) {
  return isDemoMode() ? userId : userId;
}

function normalizeRole(role) {
  return typeof role === "string" ? role.toUpperCase() : "PATIENT";
}

function formatUserPayload(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function createToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    jwtSecret,
    { expiresIn: process.env.JWT_EXPIRE_SECONDS ? Number(process.env.JWT_EXPIRE_SECONDS) : "1d" }
  );
}

function createAvatar(name) {
  return (name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

async function createRoleProfile(user, body) {
  const role = normalizeRole(body.role);

  if (role === "DOCTOR") {
    const doctorPayload = {
      userId: user._id,
      doctorId: `D-${Date.now()}`,
      name: user.name,
      email: user.email,
      phone: body.phone || "",
      specialty: body.specialty || "",
      department: body.department || "",
      qualification: body.qualification || "",
      experience: Number(body.experience || 0),
      licenseNo: body.licenseNo || "",
      consultFee: Number(body.consultFee || 0),
      schedule: body.schedule || "Not set",
      rating: 0,
      avatar: createAvatar(user.name),
    };

    if (isDemoMode()) {
      createDoctor(doctorPayload);
      return;
    }

    await Doctor.create(doctorPayload);
    return;
  }

  const patientPayload = {
    userId: user._id,
    patientId: `P-${Date.now()}`,
    name: user.name,
    email: user.email,
    phone: body.phone || "",
    age: body.age === undefined || body.age === "" ? undefined : Number(body.age),
    gender: body.gender || undefined,
    bloodGroup: body.bloodGroup || undefined,
    dob: body.dob || undefined,
    address: body.address || "",
    doctorAssigned: body.assignedDoctor || body.doctorAssigned || "",
    assignedDoctor: body.assignedDoctor || body.doctorAssigned || "",
    emergencyContact: body.emergencyContact || "",
    status: "Active",
    avatar: createAvatar(user.name),
  };

  if (isDemoMode()) {
    createPatient(patientPayload);
    return;
  }

  await Patient.create({
    ...patientPayload,
    userId: toObjectId(user._id),
  });
}

exports.signup = async (req, res) => {
  let user = null;

  try {
    const { name, email, password } = req.body;
    const role = normalizeRole(req.body.role);

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    if (!["DOCTOR", "PATIENT"].includes(role)) {
      return res.status(400).json({ message: "Only doctor and patient signup is allowed" });
    }

    const existingUser = isDemoMode()
      ? findUserByEmail(email)
      : await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user = isDemoMode()
      ? createUser({
          name,
          email,
          password: hashedPassword,
          role,
        })
      : await User.create({
          name,
          email,
          password: hashedPassword,
          role,
        });

    await createRoleProfile(user, req.body);

    const token = createToken(user);

    res.status(201).json({
      message: "Signup successful",
      token,
      user: formatUserPayload(user),
    });
  } catch (error) {
    if (!isDemoMode() && user?._id) {
      await User.findByIdAndDelete(user._id);
    }

    res.status(400).json({ message: error.message || "Signup failed" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const user = isDemoMode()
      ? findUserByEmail(email)
      : await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = createToken(user);

    res.json({
      message: "Login successful",
      token,
      user: formatUserPayload(user),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = isDemoMode()
      ? withoutPassword(findUserById(req.user.id))
      : await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

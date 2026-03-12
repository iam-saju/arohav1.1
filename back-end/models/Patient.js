const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
userId: {
type: mongoose.Schema.Types.ObjectId,
ref: "User",
unique: true,
sparse: true
},

patientId: {
type: String,
required: true,
unique: true
},

name: {
type: String,
required: true,
trim: true
},

age: {
type: Number,
min: 0
},

gender: {
type: String,
enum: ["Male", "Female", "Other"]
},

bloodGroup: {
type: String,
enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
},

phone: {
type: String,
default: ""
},

dob: {
type: Date
},

email: {
type: String
},

address: {
type: String
},

doctorAssigned: {
  type: String,
  default: ""
},

assignedDoctor: {
type: String,
default: ""
},

status: {
type: String,
default: "Active"
},

department: {
type: String
},

diagnosis: {
type: String
},

weight: {
type: String
},

height: {
type: String
},

bmi: {
type: String
},

insurance: {
type: String
},

insuranceId: {
type: String
},

avatar: {
type: String
},

emergencyContact: {
type: mongoose.Schema.Types.Mixed,
default: ""
},

allergies: {
type: [String],
default: []
},

chronicDiseases: {
type: [String],
default: []
},

registeredDate: {
type: Date,
default: Date.now
},

lastVisit: {
type: Date
}

}, { timestamps: true });

module.exports = mongoose.model("Patient", patientSchema);

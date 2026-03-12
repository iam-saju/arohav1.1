let storageMode = process.env.FORCE_LOCAL_STORAGE === "true" || !process.env.MONGO_URI
  ? "local"
  : "mongo";

const jwtSecret = process.env.JWT_SECRET || "aroha-dev-secret";

function isDemoMode() {
  return storageMode === "local";
}

function setStorageMode(mode) {
  storageMode = mode;
}

module.exports = {
  isDemoMode,
  jwtSecret,
  setStorageMode,
};

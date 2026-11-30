const upload = require("../middleware/uploadMiddleware");
const {
    uploadProfileImage
} = require("../controllers/imageController");
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {getUserProfile,updateUserProfile,} = require("../controllers/userController");
const {addProject,getProjects,updateProject,deleteProject} = require("../controllers/projectController");
const { registerUser, loginUser} = require("../controllers/authController");

router.put("/projects/:projectId", authMiddleware, updateProject);

router.post("/login", loginUser);
router.post("/register", registerUser);

router.get("/profile", authMiddleware, getUserProfile);
router.put("/profile", authMiddleware, updateUserProfile);
router.post("/projects", authMiddleware, addProject);
router.get("/projects", authMiddleware, getProjects);
router.put("/projects/:projectId", authMiddleware, updateProject);
router.delete("/projects/:projectId", authMiddleware, deleteProject);
router.post(
    "/profile/image",
    authMiddleware,
    upload.single("profileImage"),
    uploadProfileImage
);
module.exports = router;

// testing user credentials

// {
//   "name": "Test User",
//   "username": "testuser",
//   "email": "test@example.com",
//   "password": "Test@12345"
// }
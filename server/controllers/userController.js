const User = require("../models/User");



const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            user: {
                name: user.name,
                username: user.username,
                email: user.email,
                bio: user.bio,
                profileImage: user.profileImage,
                resumeUrl: user.resumeUrl,
                skills: user.skills,
                socialLinks: user.socialLinks,
                education: user.education,
                projects: user.projects,
                templateId: user.templateId
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch profile",
            error: error.message
        });
    }
};

const updateUserProfile = async (req, res) => {
    try {
        console.log("Incoming skills:", req.body.skills);
        // 1. Define fields users are allowed to update
        const allowedFields = [
            "name",
            "bio",
            "profileImage",
            "resumeUrl",
            "skills",
            "socialLinks",
            "education",
            "projects",
            "templateId"
        ];

        // 2. Build update object dynamically
        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid profile fields provided"
            });
        }

        // 3. Update the authenticated user's document
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );
        console.log("Saved skills:", updatedUser.skills);

        // 4. Check whether user exists
        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // 5. Send safe response
        return res.status(200).json({
            message: "Profile updated successfully",
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                username: updatedUser.username,
                email: updatedUser.email,
                bio: updatedUser.bio,
                profileImage: updatedUser.profileImage,
                resumeUrl: updatedUser.resumeUrl,
                skills: updatedUser.skills,
                socialLinks: updatedUser.socialLinks,
                education: updatedUser.education,
                projects: updatedUser.projects,
                templateId: updatedUser.templateId
            }
        });

    } catch (error) {
        console.error("Update Profile Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const getPublicProfile = async (req, res) => {
    try {
        const user = await User.findOne({
            username: req.params.username
        }).select(
            "name username bio profileImage resumeUrl skills socialLinks education projects templateId"
        );

        if (!user) {
            return res.status(404).json({
                message: "Portfolio not found"
            });
        }

        res.status(200).json({ user });

    } catch (error) {
        console.error("Public profile error:", error);

        res.status(500).json({
            message: "Failed to fetch portfolio"
        });
    }
};


module.exports = {
    getUserProfile,
    updateUserProfile,
    getPublicProfile
};
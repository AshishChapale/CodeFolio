const User = require("../models/User");

const addProject = async (req, res) => {
    try {
        const {
            title,
            description,
            techStack,
            repoLink,
            liveLink,
            screenshot
        } = req.body;
        if (!title || !description) {
            return res.status(400).json({
                message: "Title and description are required"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });


        }

        user.projects.push({
            title,
            description,
            techStack,
            repoLink,
            liveLink,
            screenshot
        });

        await user.save();

        const newProject = user.projects[user.projects.length - 1];

        return res.status(201).json({
            message: "Project added successfully",
            project: newProject
        });

    } catch (error) {
        console.error("Add Project Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const getProjects = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                message: "user does not exist"
            });
        }
        return res.status(200).json({
            projects: user.projects
        })
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

const updateProject = async (req, res) => {
    try {
        const projectId = req.params.projectId;

        const {
            title,
            description,
            techStack,
            repoLink,
            liveLink,
            screenshot
        } = req.body;

        // 1. Find logged-in user
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // 2. Find project inside user's projects array
        const project = user.projects.id(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // 3. Update only the fields provided
        if (title !== undefined) project.title = title;
        if (description !== undefined) project.description = description;
        if (techStack !== undefined) project.techStack = techStack;
        if (repoLink !== undefined) project.repoLink = repoLink;
        if (liveLink !== undefined) project.liveLink = liveLink;
        if (screenshot !== undefined) project.screenshot = screenshot;

        // 4. Save changes
        await user.save();

        // 5. Send response
        return res.status(200).json({
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        console.error("Update Project Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const deleteProject = async (req, res) => {
    try {
        const projectId = req.params.projectId;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "user not found"
            });
        }

        const project = await user.projects.id(projectId); if (!project) {
            return res.status(404).json({
                message: "project not found"
            });
        }

        project.deleteOne();

        await user.save();

        return res.status(200).json({
            message: "Project deleted successfully"
        });

    } catch (error) {
        console.error("Delete Project Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    addProject,
    getProjects,
    updateProject,
    deleteProject
};
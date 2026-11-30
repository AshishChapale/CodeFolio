
import { useEffect, useState } from "react";
import API from "../services/api";

function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        techStack: "",
        repoLink: "",
        liveLink: "",
        screenshot: ""
    });

    // Fetch projects when component loads
    const fetchProjects = async () => {
        try {
            const response = await API.get("/auth/projects");
            setProjects(response.data.projects || []);
        } catch (error) {
            console.error("Failed to fetch projects:", error);
            setMessage(
                error.response?.data?.message ||
                "Failed to load projects"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Clear form
    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            techStack: "",
            repoLink: "",
            liveLink: "",
            screenshot: ""
        });

        setEditingId(null);
    };

    // Add or update project
    const handleSubmit = async (e) => {
        e.preventDefault();

        const projectData = {
            ...formData,
            techStack: formData.techStack
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean)
        };

        try {
            if (editingId) {
                await API.put(
                    `/auth/projects/${editingId}`,
                    projectData
                );

                setMessage("Project updated successfully!");
            } else {
                await API.post("/auth/projects", projectData);

                setMessage("Project added successfully!");
            }

            resetForm();
            await fetchProjects();

        } catch (error) {
            console.error("Project save failed:", error);

            setMessage(
                error.response?.data?.message ||
                "Failed to save project"
            );
        }
    };

    // Load project data into form for editing
    const handleEdit = (project) => {
        setEditingId(project._id);

        setFormData({
            title: project.title || "",
            description: project.description || "",
            techStack: (project.techStack || []).join(", "),
            repoLink: project.repoLink || "",
            liveLink: project.liveLink || "",
            screenshot: project.screenshot || ""
        });

        setMessage("");
    };

    // Delete project
    const handleDelete = async (projectId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/auth/projects/${projectId}`);

            setMessage("Project deleted successfully!");

            if (editingId === projectId) {
                resetForm();
            }

            await fetchProjects();

        } catch (error) {
            console.error("Project deletion failed:", error);

            setMessage(
                error.response?.data?.message ||
                "Failed to delete project"
            );
        }
    };

    if (loading) {
        return <p className="ui-empty">Loading projects…</p>;
    }

    return (
        <>
            <div className="ui-card">
                <h2>{editingId ? "Edit project" : "Add a project"}</h2>
                <p className="sub">Projects appear as cards on your public portfolio.</p>

                <form onSubmit={handleSubmit} className="ui-grid">
                    <label className="ui-field">Title
                        <input type="text" name="title" placeholder="e.g. Realtime chat app"
                            value={formData.title} onChange={handleChange} required />
                    </label>
                    <label className="ui-field">Description
                        <textarea name="description" placeholder="What it does and what you built"
                            value={formData.description} onChange={handleChange} required />
                    </label>
                    <label className="ui-field">Tech stack
                        <input type="text" name="techStack" placeholder="React, Node.js, MongoDB"
                            value={formData.techStack} onChange={handleChange} />
                    </label>
                    <div className="ui-grid two">
                        <label className="ui-field">Repository URL
                            <input type="url" name="repoLink" placeholder="https://github.com/…"
                                value={formData.repoLink} onChange={handleChange} />
                        </label>
                        <label className="ui-field">Live demo URL
                            <input type="url" name="liveLink" placeholder="https://…"
                                value={formData.liveLink} onChange={handleChange} />
                        </label>
                    </div>
                    <label className="ui-field">Screenshot URL
                        <input type="url" name="screenshot" placeholder="https://…/preview.png"
                            value={formData.screenshot} onChange={handleChange} />
                    </label>
                    <div className="ui-inline">
                        <button className="ui-btn primary" type="submit">
                            {editingId ? "Update project" : "Add project"}
                        </button>
                        {editingId && (
                            <button className="ui-btn" type="button" onClick={resetForm}>Cancel</button>
                        )}
                        {message && <span className="toast" role="status" style={{ alignSelf: "center" }}>{message}</span>}
                    </div>
                </form>
            </div>

            <div className="ui-card">
                <h2>Your projects ({projects.length})</h2>
                <div className="list">
                    {projects.length === 0 ? (
                        <p className="ui-empty">No projects yet. Add your first one above.</p>
                    ) : projects.map((project) => (
                        <div className="proj" key={project._id}>
                            {project.screenshot
                                ? <img src={project.screenshot} alt="" />
                                : <div className="thumb" />}
                            <div>
                                <h4>{project.title}</h4>
                                <div className="meta">{(project.techStack || []).join(" · ") || "No tech stack"}</div>
                            </div>
                            <div className="proj-actions">
                                <button className="ui-btn sm" type="button" onClick={() => handleEdit(project)}>Edit</button>
                                <button className="ui-btn sm danger" type="button" onClick={() => handleDelete(project._id)}>Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

export default Projects;

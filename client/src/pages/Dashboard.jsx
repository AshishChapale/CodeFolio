import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Projects from "../components/Projects";
import { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/app.css";

function Dashboard() {

    const { setToken } = useAuth();
    const navigate = useNavigate();

    const [tab, setTab] = useState("profile");
    const [selectedTemplate, setSelectedTemplate] = useState("minimalist");
    const [templateMessage, setTemplateMessage] = useState("");

    const [user, setUser] = useState(null);
    const [skills, setSkills] = useState([]);
    const [newCategory, setNewCategory] = useState("");
    const [newSkill, setNewSkill] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");

    const [education, setEducation] = useState([]);

    const [socialLinks, setSocialLinks] = useState({
        github: "",
        linkedin: "",
        website: ""
    });

    const [newEducation, setNewEducation] = useState({
        degree: "",
        institution: "",
        startYear: "",
        endYear: ""
    });

    const [formData, setFormData] = useState({
        name: "",
        bio: "",
        resumeUrl: ""
    });

    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [uploading, setUploading] = useState(false);

    // Fetch user profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await API.get("/auth/profile");
                const profile = response.data.user;

                setUser(profile);
                setSkills(profile.skills || []);
                setEducation(profile.education || []);
                setSocialLinks({
                    github: profile.socialLinks?.github || "",
                    linkedin: profile.socialLinks?.linkedin || "",
                    website: profile.socialLinks?.website || ""
                });

                setFormData({
                    name: profile.name || "",
                    bio: profile.bio || "",
                    resumeUrl: profile.resumeUrl || ""
                });
                setSelectedTemplate(profile.templateId || "minimalist");

            } catch (error) {
                console.error("Profile fetch failed:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Create and clean up image preview URL
    useEffect(() => {
        if (!selectedImage) {
            setPreviewUrl("");
            return;
        }

        const objectUrl = URL.createObjectURL(selectedImage);
        setPreviewUrl(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [selectedImage]);

    // logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        setToken(null);
        navigate("/login", { replace: true });
    };

    // Handle profile image selection
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessage("Please select a valid image");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage("Image must be smaller than 5 MB");
            e.target.value = "";
            return;
        }

        setSelectedImage(file);
        setMessage("");

        console.log("Selected image:", file);
    };
    // handle template
    const handleTemplateSave = async () => {
        try {
            await API.put("/auth/profile", {
                templateId: selectedTemplate
            });

            setUser((prev) => ({
                ...prev,
                templateId: selectedTemplate
            }));

            setTemplateMessage("Template saved successfully!");
        } catch (error) {
            console.error("Template save error:", error);
            setTemplateMessage("Failed to save template.");
        }
    };

    // Upload image to Cloudinary
    const handleImageUpload = async () => {
        if (!selectedImage) {
            setMessage("Please select an image first");
            return;
        }

        const imageData = new FormData();
        imageData.append("profileImage", selectedImage);

        try {
            setUploading(true);
            setMessage("");

            const response = await API.post(
                "/auth/profile/image",
                imageData
            );

            setUser((prevUser) => ({
                ...prevUser,
                profileImage: response.data.profileImage
            }));

            setSelectedImage(null);

            setMessage("Profile image uploaded successfully!");

        } catch (error) {
            console.error("Image upload failed:", error);

            setMessage(
                error.response?.data?.message ||
                "Image upload failed"
            );

        } finally {
            setUploading(false);
        }
    };

    // Handle profile form changes
    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    // Save profile changes
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await API.put("/auth/profile", {
                ...formData,
                skills,
                education,
                socialLinks
            })

            const updatedUser = response.data.user || response.data;

            setUser((prevUser) => ({
                ...prevUser,
                ...updatedUser
            }));

            setMessage("Profile updated successfully!");

        } catch (error) {
            console.error("Profile update failed:", error);

            setMessage(
                error.response?.data?.message ||
                "Failed to update profile"
            );
        }
    };

    if (loading) {
        return <div className="ui" style={{ display: "grid", placeItems: "center" }}><p className="toast">Loading your dashboard…</p></div>;
    }

    if (!user) {
        return <div className="ui" style={{ display: "grid", placeItems: "center" }}><p className="form-error">Unable to load profile. Please sign in again.</p></div>;
    }

    const handleAddCategory = () => {
        const category = newCategory.trim();

        if (!category) return;

        const alreadyExists = skills.some(
            (item) => item.category.toLowerCase() === category.toLowerCase()
        );

        if (alreadyExists) {
            setMessage("Category already exists");
            return;
        }

        setSkills((prev) => [
            ...prev,
            { category, items: [] }
        ]);

        setNewCategory("");
        setMessage("");
    };

    const handleAddSkill = () => {
        const skill = newSkill.trim();

        if (!skill || !selectedCategory) return;

        setSkills((prev) =>
            prev.map((item) => {
                if (item.category !== selectedCategory) {
                    return item;
                }

                const exists = item.items.some(
                    (s) => s.toLowerCase() === skill.toLowerCase()
                );

                if (exists) return item;

                return {
                    ...item,
                    items: [...item.items, skill]
                };
            })
        );

        setNewSkill("");
    };

    const handleRemoveSkill = (category, skillToRemove) => {
        setSkills((prev) =>
            prev.map((item) =>
                item.category === category
                    ? {
                        ...item,
                        items: item.items.filter(
                            (skill) => skill !== skillToRemove
                        )
                    }
                    : item
            )
        );
    };

    const handleDeleteCategory = (categoryToDelete) => {
        setSkills((prev) =>
            prev.filter(
                (item) => item.category !== categoryToDelete
            )
        );

        if (selectedCategory === categoryToDelete) {
            setSelectedCategory("");
        }
    };

    // handleaddeducation

    const handleAddEducation = () => {
        const { degree, institution, startYear, endYear } = newEducation;

        // Validate empty fields
        if (!degree.trim() || !institution.trim() || !startYear || !endYear) {
            setMessage("Please fill in all education fields");
            return;
        }

        // Convert years into numbers
        const start = Number(startYear);
        const end = Number(endYear);

        // Validate years
        if (!Number.isInteger(start) || !Number.isInteger(end)) {
            setMessage("Please enter valid years");
            return;
        }

        if (end < start) {
            setMessage("End year cannot be earlier than start year");
            return;
        }

        // Add education
        const educationData = {
            degree: degree.trim(),
            institution: institution.trim(),
            startYear: start,
            endYear: end
        };

        setEducation((prev) => [...prev, educationData]);

        // Reset form
        setNewEducation({
            degree: "",
            institution: "",
            startYear: "",
            endYear: ""
        });

        setMessage("Education added successfully!");
    };
    // end of handleaddedu

    const handleDeleteEducation = (indexToDelete) => {
        setEducation((prev) =>
            prev.filter((_, index) => index !== indexToDelete)
        );

        setMessage("Education removed successfully!");
    };

    const TABS = [
        ["profile", "Profile"],
        ["projects", "Projects"],
        ["skills", "Skills"],
        ["background", "Education & links"],
        ["appearance", "Appearance"]
    ];
    const TEMPLATES = [
        ["minimalist", "Studio", "Warm, editorial, serif headline", "#faf8f5", "#c2410c"],
        ["corporate", "Slate", "Clean, trusted, business blue", "#f4f7fb", "#1d4ed8"],
        ["cyberpunk", "Midnight", "Dark, technical, teal accent", "#0b0d14", "#5eead4"]
    ];
    const showSaveBar = ["profile", "skills", "background"].includes(tab);
    const initial = (user.name || "?").trim()[0]?.toUpperCase();

    return (
        <div className="ui shell">
            <aside className="side">
                <div className="logo"><i>{"</>"}</i> CodeFolio</div>
                <nav className="nav" aria-label="Dashboard">
                    {TABS.map(([id, label]) => (
                        <button key={id} type="button" aria-current={tab === id ? "page" : undefined}
                            onClick={() => setTab(id)}>{label}</button>
                    ))}
                </nav>
                <div className="side-foot">
                    <div className="who"><b>{user.name}</b>@{user.username}</div>
                    <a className="ui-btn sm" href={`/${user.username}`} target="_blank" rel="noreferrer">View portfolio ↗</a>
                    <button className="ui-btn sm" type="button" onClick={handleLogout}>Log out</button>
                </div>
            </aside>

            <main className="main">
                <div className="main-head">
                    <div>
                        <h1>{TABS.find(([id]) => id === tab)[1]}</h1>
                        <p>{user.email}</p>
                    </div>
                </div>

                {tab === "profile" && (
                    <>
                        <div className="ui-card">
                            <h2>Photo</h2>
                            <p className="sub">JPG, PNG or WebP up to 5 MB.</p>
                            <div className="avatar-row">
                                {previewUrl || user.profileImage
                                    ? <img className="avatar-lg" src={previewUrl || user.profileImage} alt="Profile" />
                                    : <div className="avatar-lg">{initial}</div>}
                                <div className="ui-grid">
                                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} />
                                    <div>
                                        <button className="ui-btn" type="button" onClick={handleImageUpload}
                                            disabled={!selectedImage || uploading}>
                                            {uploading ? "Uploading…" : "Upload photo"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="ui-card">
                            <h2>About you</h2>
                            <p className="sub">This is the headline section of your public page.</p>
                            <div className="ui-grid">
                                <label className="ui-field">Name
                                    <input type="text" name="name" value={formData.name} onChange={handleChange} />
                                </label>
                                <label className="ui-field">Bio
                                    <textarea name="bio" value={formData.bio} onChange={handleChange}
                                        placeholder="A short professional summary" />
                                </label>
                                <label className="ui-field">Resume URL
                                    <input type="url" name="resumeUrl" value={formData.resumeUrl}
                                        onChange={handleChange} placeholder="https://…" />
                                </label>
                            </div>
                        </div>
                    </>
                )}

                {tab === "projects" && <Projects />}

                {tab === "skills" && (
                    <>
                        <div className="ui-card">
                            <h2>Add skills</h2>
                            <p className="sub">Group skills into categories like “Languages” or “Tools”.</p>
                            <div className="ui-grid">
                                <div className="ui-inline">
                                    <input type="text" placeholder="New category, e.g. Frontend" value={newCategory}
                                        onChange={(e) => setNewCategory(e.target.value)} />
                                    <button className="ui-btn" type="button" onClick={handleAddCategory}>Add category</button>
                                </div>
                                <div className="ui-inline">
                                    <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                                        <option value="">Select category</option>
                                        {skills.map((item) => (
                                            <option key={item.category} value={item.category}>{item.category}</option>
                                        ))}
                                    </select>
                                    <input type="text" placeholder="Skill name" value={newSkill}
                                        onChange={(e) => setNewSkill(e.target.value)} />
                                    <button className="ui-btn" type="button" onClick={handleAddSkill}>Add skill</button>
                                </div>
                            </div>
                        </div>

                        <div className="ui-card">
                            <h2>Your skills</h2>
                            <div className="list">
                                {skills.length === 0 ? (
                                    <p className="ui-empty">No categories yet.</p>
                                ) : skills.map((item) => (
                                    <div className="cat" key={item.category}>
                                        <div className="cat-head">
                                            <h4>{item.category}</h4>
                                            <button className="ui-btn sm danger" type="button"
                                                onClick={() => handleDeleteCategory(item.category)}>Delete category</button>
                                        </div>
                                        <div className="cat-chips">
                                            {item.items.length === 0 && <span className="toast">No skills yet</span>}
                                            {item.items.map((skill) => (
                                                <span className="ui-chip" key={skill}>
                                                    {skill}
                                                    <button type="button" aria-label={`Remove ${skill}`}
                                                        onClick={() => handleRemoveSkill(item.category, skill)}>×</button>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {tab === "background" && (
                    <>
                        <div className="ui-card">
                            <h2>Social links</h2>
                            <p className="sub">Shown as buttons in your hero section.</p>
                            <div className="ui-grid">
                                {[["github", "GitHub", "https://github.com/username"],
                                  ["linkedin", "LinkedIn", "https://linkedin.com/in/username"],
                                  ["website", "Personal website", "https://yourwebsite.com"]].map(([key, label, ph]) => (
                                    <label className="ui-field" key={key}>{label}
                                        <input type="url" placeholder={ph} value={socialLinks[key]}
                                            onChange={(e) => setSocialLinks({ ...socialLinks, [key]: e.target.value })} />
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="ui-card">
                            <h2>Education</h2>
                            <p className="sub">Add a degree, then save your changes.</p>
                            <div className="ui-grid">
                                <div className="ui-inline">
                                    <input type="text" placeholder="Degree (e.g. B.Tech CSE)" value={newEducation.degree}
                                        onChange={(e) => setNewEducation({ ...newEducation, degree: e.target.value })} />
                                    <input type="text" placeholder="Institution" value={newEducation.institution}
                                        onChange={(e) => setNewEducation({ ...newEducation, institution: e.target.value })} />
                                </div>
                                <div className="ui-inline">
                                    <input type="number" placeholder="Start year" value={newEducation.startYear}
                                        onChange={(e) => setNewEducation({ ...newEducation, startYear: e.target.value })} />
                                    <input type="number" placeholder="End year" value={newEducation.endYear}
                                        onChange={(e) => setNewEducation({ ...newEducation, endYear: e.target.value })} />
                                    <button className="ui-btn" type="button" onClick={handleAddEducation}>Add education</button>
                                </div>
                            </div>
                            <div className="list">
                                {education.length === 0 ? (
                                    <p className="ui-empty">No education added yet.</p>
                                ) : education.map((item, index) => (
                                    <div className="row" key={item._id || index}>
                                        <div>
                                            <h4>{item.degree}</h4>
                                            <p>{item.institution} · {item.startYear} – {item.endYear}</p>
                                        </div>
                                        <button className="ui-btn sm danger" type="button"
                                            onClick={() => handleDeleteEducation(index)}>Remove</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {tab === "appearance" && (
                    <div className="ui-card">
                        <h2>Portfolio theme</h2>
                        <p className="sub">Same content, three professional looks. Switch any time.</p>
                        <div className="tpls">
                            {TEMPLATES.map(([id, name, desc, bg, accent]) => (
                                <button key={id} type="button" className="tpl" aria-pressed={selectedTemplate === id}
                                    onClick={() => setSelectedTemplate(id)}>
                                    <div className="sw" style={{ background: bg }}>
                                        <i style={{ background: id === "cyberpunk" ? "#e8eaf2" : "#1c1917" }} />
                                        <i style={{ background: id === "cyberpunk" ? "#e8eaf2" : "#1c1917" }} />
                                        <i style={{ background: accent }} />
                                    </div>
                                    <div><b>{name}</b><br /><span>{desc}</span></div>
                                </button>
                            ))}
                        </div>
                        <div className="ui-inline" style={{ marginTop: 20, alignItems: "center" }}>
                            <button className="ui-btn primary" type="button" onClick={handleTemplateSave}>Save theme</button>
                            {templateMessage && <span className="toast" role="status">{templateMessage}</span>}
                        </div>
                    </div>
                )}
            </main>

            {showSaveBar && (
                <form className="savebar" onSubmit={handleSubmit}>
                    <span className="toast" role="status">{message || "Changes are saved when you click Save."}</span>
                    <button className="ui-btn primary" type="submit">Save changes</button>
                </form>
            )}
        </div>
    );
}

export default Dashboard;

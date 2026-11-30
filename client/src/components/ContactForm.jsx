import "./ContactForm.css";
import { useState } from "react";
import API from "../services/api";

function ContactForm({ username, templateId }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });

    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({
        type: "",
        message: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setStatus({ type: "", message: "" });

        try {
            const response = await API.post(
                `/users/${username}/contact`,
                formData
            );

            setStatus({
                type: "success",
                message: response.data.message
            });

            setFormData({
                name: "",
                email: "",
                subject: "",
                message: ""
            });

        } catch (error) {
            setStatus({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "Failed to send message. Please try again."
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="contact-section" id="contact">
            <div className="pf-wrap contact-grid">
                <div>
                    <h2>Let’s work together</h2>
                    <p className="lead">
                        Have an opportunity or want to collaborate? Send a message and I’ll get back to you.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="contact-row">
                        <label>Name
                            <input type="text" name="name" value={formData.name}
                                onChange={handleChange} maxLength={100} required />
                        </label>
                        <label>Email
                            <input type="email" name="email" value={formData.email}
                                onChange={handleChange} maxLength={254} required />
                        </label>
                    </div>
                    <label>Subject
                        <input type="text" name="subject" value={formData.subject}
                            onChange={handleChange} maxLength={150} required />
                    </label>
                    <label>Message
                        <textarea name="message" value={formData.message}
                            onChange={handleChange} maxLength={5000} rows={5} required />
                    </label>
                    <button type="submit" disabled={loading}>
                        {loading ? "Sending..." : "Send message"}
                    </button>
                    {status.message && (
                        <p className={status.type === "success" ? "contact-success" : "contact-error"} role="status">
                            {status.message}
                        </p>
                    )}
                </form>
            </div>
        </section>
    );
}

export default ContactForm;

import ContactForm from "../components/ContactForm";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useParams } from "react-router-dom";
import API from "../services/api";
import TemplateRenderer from "../components/TemplateRenderer";
import "../styles/portfolio.css";

function PublicPortfolio() {
    const { username } = useParams();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPublicProfile = async () => {
            try {
                const response = await API.get(`/users/${username}`);
                setUser(response.data.user);
            } catch (error) {
                console.error("Portfolio fetch failed:", error);
                setError(
                    error.response?.data?.message ||
                    "Unable to load portfolio"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPublicProfile();
    }, [username]);

    if (loading) {
        return (
            <div className="pf-state" role="status">
                <div><div className="pf-spin" />Loading portfolio…</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="pf-state">
                <div><h2>Portfolio not found</h2><p>{error}</p></div>
            </div>
        );
    }

    return<>
    <Helmet>
    <title>{user.name} | Portfolio</title>

    <meta
        name="description"
        content={user.bio || `${user.name}'s developer portfolio`}
    />

    <meta property="og:title" content={`${user.name} | Portfolio`} />
    <meta
        property="og:description"
        content={user.bio || `${user.name}'s developer portfolio`}
    />
</Helmet>
    <TemplateRenderer user={user}>
        <ContactForm
            username={user.username}
            templateId={user.templateId}
        />

        <footer className="pf-footer">
            <div className="pf-wrap">
                © {new Date().getFullYear()} {user.name} · Built with <a href="/login">CodeFolio</a>
            </div>
        </footer>
    </TemplateRenderer>
</>
}

export default PublicPortfolio;

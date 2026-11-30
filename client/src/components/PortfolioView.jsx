import "../styles/portfolio.css";

const initials = (name = "") =>
    name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

function PortfolioView({ user, theme = "minimalist", children }) {
    const skills = (user.skills || []).filter((s) => s.items?.length);
    const projects = user.projects || [];
    const education = user.education || [];
    const social = user.socialLinks || {};
    const socials = [
        ["GitHub", social.github],
        ["LinkedIn", social.linkedin],
        ["Website", social.website]
    ].filter(([, url]) => url);

    return (
        <div className="pf" data-theme={theme}>
            <nav className="pf-nav" aria-label="Sections">
                <div className="pf-wrap">
                    <a className="pf-brand" href="#top">{user.name}</a>
                    <div className="pf-links">
                        {projects.length > 0 && <a href="#projects">Projects</a>}
                        {skills.length > 0 && <a href="#skills">Skills</a>}
                        {education.length > 0 && <a href="#education">Education</a>}
                        <a href="#contact">Contact</a>
                    </div>
                </div>
            </nav>

            <header className="pf-hero" id="top">
                <div className="pf-wrap">
                    <div>
                        <p className="pf-eyebrow">Open to opportunities</p>
                        <h1>{user.name}</h1>
                        {user.bio && <p className="pf-bio">{user.bio}</p>}
                        <div className="pf-cta">
                            <a className="pf-btn primary" href="#contact">Get in touch</a>
                            {user.resumeUrl && (
                                <a className="pf-btn" href={user.resumeUrl} target="_blank" rel="noreferrer">Resume ↗</a>
                            )}
                            {socials.map(([label, url]) => (
                                <a key={label} className="pf-btn" href={url} target="_blank" rel="noreferrer">{label} ↗</a>
                            ))}
                        </div>
                    </div>
                    {user.profileImage ? (
                        <img className="pf-avatar" src={user.profileImage} alt={user.name} />
                    ) : (
                        <div className="pf-avatar ph" aria-hidden="true">{initials(user.name)}</div>
                    )}
                </div>
            </header>

            {projects.length > 0 && (
                <section className="pf-section" id="projects">
                    <div className="pf-wrap">
                        <div className="pf-head"><span>01</span><h2>Selected work</h2></div>
                        <div className="pf-projects">
                            {projects.map((p) => (
                                <article className="pf-project" key={p._id || p.title}>
                                    <div className={`pf-shot ${p.screenshot ? "" : "ph"}`}>
                                        {p.screenshot
                                            ? <img src={p.screenshot} alt={`${p.title} screenshot`} loading="lazy" />
                                            : <span>{"</>"}</span>}
                                    </div>
                                    <div className="pf-pbody">
                                        <h3>{p.title}</h3>
                                        <p>{p.description}</p>
                                        {p.techStack?.length > 0 && (
                                            <div className="pf-chips">
                                                {p.techStack.map((t) => <span className="pf-chip" key={t}>{t}</span>)}
                                            </div>
                                        )}
                                        <div className="pf-plinks">
                                            {p.liveLink && <a href={p.liveLink} target="_blank" rel="noreferrer">Live demo ↗</a>}
                                            {p.repoLink && <a href={p.repoLink} target="_blank" rel="noreferrer">Source ↗</a>}
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {skills.length > 0 && (
                <section className="pf-section" id="skills">
                    <div className="pf-wrap">
                        <div className="pf-head"><span>02</span><h2>Skills</h2></div>
                        <div className="pf-skills">
                            {skills.map((c, i) => (
                                <div className="pf-card" key={c._id || i}>
                                    <h3>{c.category}</h3>
                                    <div className="pf-chips">
                                        {c.items.map((s) => <span className="pf-chip" key={s}>{s}</span>)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {education.length > 0 && (
                <section className="pf-section" id="education">
                    <div className="pf-wrap">
                        <div className="pf-head"><span>03</span><h2>Education</h2></div>
                        <ol className="pf-timeline">
                            {education.map((e, i) => (
                                <li key={e._id || i}>
                                    <span className="pf-years">{e.startYear} – {e.endYear}</span>
                                    <h3>{e.degree}</h3>
                                    <p>{e.institution}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>
            )}

            {children}
        </div>
    );
}

export default PortfolioView;

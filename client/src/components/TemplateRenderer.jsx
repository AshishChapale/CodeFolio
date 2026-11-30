import PortfolioView from "./PortfolioView";

// templateId values are unchanged in the backend enum:
// minimalist -> "Studio" (warm light), corporate -> "Slate" (blue), cyberpunk -> "Midnight" (dark)
function TemplateRenderer({ user, children }) {
    const theme = ["cyberpunk", "corporate"].includes(user?.templateId)
        ? user.templateId
        : "minimalist";
    return <PortfolioView user={user} theme={theme}>{children}</PortfolioView>;
}

export default TemplateRenderer;

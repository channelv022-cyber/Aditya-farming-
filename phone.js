window.GamePhone = {
    toggle() {
        const panel = document.getElementById("phone-ui");
        if (!panel) return;
        panel.style.display = panel.style.display === "block" ? "none" : "block";
    },
    setWeatherText(text) {
        const el = document.getElementById("weather-status");
        if (el) el.textContent = text;
    }
};

document.getElementById("btn-phone")?.addEventListener("click", () => window.GamePhone.toggle());
document.getElementById("btn-close-phone")?.addEventListener("click", () => window.GamePhone.toggle());

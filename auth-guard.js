
async function requireLogin() {
    try {
        const { data, error } = await db.auth.getUser();

        if (error || !data.user) {
            window.location.replace("login.html");
            return;
        }

        document.documentElement.style.visibility = "visible";

        db.auth.onAuthStateChange((event) => {
            if (event === "SIGNED_OUT") {
                window.location.replace("login.html");
            }
        });

    } catch (error) {
        console.error("Authentication error:", error);
        window.location.replace("login.html");
    }
}

requireLogin();


async function requireLogin() {
    try {
        const { data, error } = await db.auth.getSession();

        if (error) throw error;

        if (!data.session) {
            window.location.replace("login.html");
            return;
        }

        const { data: userData, error: userError } =
            await db.auth.getUser();

        if (userError || !userData.user) {
            throw new Error(
                userError?.message || "User verification failed."
            );
        }

        document.documentElement.style.visibility = "visible";

        db.auth.onAuthStateChange((event) => {
            if (event === "SIGNED_OUT") {
                window.location.replace("login.html");
            }
        });

    } catch (error) {
        console.error("Authentication error:", error);

        document.documentElement.style.visibility = "visible";

        document.body.replaceChildren();

        const panel = document.createElement("div");
        panel.style.cssText =
            "padding:40px;text-align:center;font-family:Arial";

        const heading = document.createElement("h2");
        heading.textContent = "Authentication Error";

        const message = document.createElement("p");
        message.textContent = error.message;

        const button = document.createElement("button");
        button.textContent = "Return to Login";
        button.style.cssText = "padding:12px 24px;cursor:pointer";

        button.onclick = async () => {
            try {
                await db.auth.signOut({ scope: "local" });
                window.location.replace("login.html");
            } catch (err) {
                message.textContent = err.message;
            }
        };

        panel.append(heading, message, button);
        document.body.appendChild(panel);
    }
}

requireLogin();

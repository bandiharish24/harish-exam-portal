
document.addEventListener("DOMContentLoaded", async () => {

    let signedOut = false;

    db.auth.onAuthStateChange(event => {
        if (event === "SIGNED_OUT") {
            signedOut = true;
            document.getElementById("adminLink")?.remove();
        }
    });

    try {
        const { data: { user }, error: authError } =
            await db.auth.getUser();

        if (authError || !user) return;

        const { data: isAdmin, error } =
            await db.rpc("is_admin");

        if (error || !isAdmin || signedOut) return;

        const button = document.createElement("a");

        button.id = "adminLink";
        button.href = "admin.html";
        button.textContent = "⚙️ Admin Dashboard";

        button.style.cssText = `
            display: block;
            background: #1e3a8a;
            color: white;
            padding: 15px;
            margin: 15px;
            border-radius: 10px;
            text-decoration: none;
            text-align: center;
            font-weight: bold;
        `;

        const header = document.querySelector("header");

        if (header) {
            header.after(button);
        }

    } catch (error) {
        console.error("Admin check failed:", error);
    }

});


let registerMode = false;

const get = id => document.getElementById(id);

const message = get("message");

get("toggle-mode").onclick = () => {
  registerMode = !registerMode;

  get("auth-title").textContent = registerMode
    ? "Student Registration"
    : "Student Login";

  get("full-name").hidden = !registerMode;
  get("full-name").required = registerMode;

  get("password").autocomplete = registerMode
    ? "new-password"
    : "current-password";

  get("auth-submit").textContent = registerMode
    ? "Register"
    : "Login";

  get("toggle-mode").textContent = registerMode
    ? "Already have an account? Login"
    : "Create New Account";

  message.textContent = "";
};

get("auth-form").onsubmit = async event => {
  event.preventDefault();

  const email = get("email").value.trim();
  const password = get("password").value;
  const name = get("full-name").value.trim();

  const button = get("auth-submit");
  button.disabled = true;

  message.style.color = "#2563eb";
  message.textContent = "Please wait...";

  try {
    if (registerMode) {

      const { error } = await db.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            full_name: name
          },
          emailRedirectTo:
            "https://bandiharish24.github.io/harish-exam-portal/"
        }
      });

      if (error) throw error;

      message.style.color = "green";
      message.textContent =
        "Registration submitted. Check your email to verify your account.";

    } else {

      const { error } =
        await db.auth.signInWithPassword({
          email: email,
          password: password
        });

      if (error) throw error;

      window.location.href = "index.html";
    }

  } catch (error) {
    message.style.color = "red";
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
};

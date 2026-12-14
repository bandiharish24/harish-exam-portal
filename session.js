
async function updateSession() {
  const { data, error } = await db.auth.getUser();

  const user = error ? null : data.user;

  const account = document.getElementById("account");

  account.replaceChildren();

  if (user) {
    const name = document.createElement("p");

    name.textContent = "Welcome, " +
      (user.user_metadata.full_name || user.email);

    const logout = document.createElement("button");

    logout.textContent = "Logout";

    logout.onclick = async () => {
      const { error } = await db.auth.signOut();

      if (error) {
        alert(error.message);
        return;
      }

      window.location.reload();
    };

    account.append(name, logout);

  } else {
    const login = document.createElement("button");

    login.textContent = "Student Login / Register";

    login.onclick = () => {
      window.location.href = "login.html";
    };

    account.append(login);
  }
}

updateSession();

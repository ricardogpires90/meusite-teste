document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formLogin");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();

    // Lê os utilizadores do localStorage
    const users = JSON.parse(localStorage.getItem("users")) || [];

    // Procura o utilizador
    const user = users.find(u => u.email === email);

    if (!user) {
      alert("Utilizador não encontrado!");
      return;
    }

    // ✅ Garante que tem coins iniciais (para utilizadores antigos)
    if (user.coins === undefined || user.coins === null) {
      user.coins = 5;
    }

    // Garante que os outros campos essenciais existem
    if (user.trocas === undefined) user.trocas = 0;
    if (user.mediaAvaliacoes === undefined) user.mediaAvaliacoes = 0;
    if (!user.avatar) user.avatar = "img/default-avatar.png";
    if (!user.status) user.status = "online";

    // Atualiza o status para "online"
    user.status = "online";

    // Atualiza o localStorage
    const idx = users.findIndex(u => u.email === email);
    if (idx !== -1) users[idx] = user;
    localStorage.setItem("users", JSON.stringify(users));

    // Guarda o utilizador logado
    localStorage.setItem("loggedInUser", JSON.stringify(user));

    // Redireciona para o perfil
    window.location.href = "perfil.html";
  });
});

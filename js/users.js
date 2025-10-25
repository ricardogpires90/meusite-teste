document.addEventListener("DOMContentLoaded", () => {
  const lista = document.getElementById("listaUsers");

  let usersGuardados = JSON.parse(localStorage.getItem("users")) || [];
  let userAtual = JSON.parse(localStorage.getItem("loggedInUser"));
  if (!lista || !userAtual) return;

  // Mostrar todos os utilizadores (menos o próprio)
  function mostrarUsers(users) {
    lista.innerHTML = "";
    users.forEach(user => {
      if (user.email === userAtual.email) return;

      const card = document.createElement("div");
      card.classList.add("user-card");
      card.style.backgroundColor = user.cardColor || "#fff";
      card.style.color = user.textColor || "#333";
      card.style.borderRadius = user.cardShape || "12px";

      card.innerHTML = `
        <img src="${user.avatar || 'img/avatars/default-avatar.png'}" class="user-foto">
        <h3>${user.nickname}</h3>
        <p><strong>Sexo:</strong> ${user.sexo || "—"}</p>
        <p><strong>Curso:</strong> ${user.curso || "—"}</p>
        <p><strong>Ensina:</strong> ${user.ensina || "—"}</p>
        <p><strong>Quer aprender:</strong> ${user.aprende || "—"}</p>
        <button class="btn-troca">Enviar proposta</button>
      `;

      // Botão envia proposta diretamente
      card.querySelector(".btn-troca")?.addEventListener("click", () => enviarProposta(user));
      lista.appendChild(card);
    });
  }

  mostrarUsers(usersGuardados);

  // Função que envia a proposta sem modal
  function enviarProposta(userSelecionado) {
    if (!userSelecionado || !userAtual) return alert("Erro: utilizador inválido.");

    let propostas = JSON.parse(localStorage.getItem("propostasRecebidas")) || [];

    // Impedir propostas duplicadas
    const existePendente = propostas.some(p =>
      p.de === userAtual.email &&
      p.para === userSelecionado.email &&
      p.status === "pending"
    );
    if (existePendente) {
      alert("⚠️ Já existe uma proposta pendente para este utilizador.");
      return;
    }

    // Verificar se é MATCH
    const ehMatch =
      userSelecionado.ensina?.toLowerCase() === userAtual.aprende?.toLowerCase() &&
      userSelecionado.aprende?.toLowerCase() === userAtual.ensina?.toLowerCase();

    const novoId = propostas.length ? Math.max(...propostas.map(p => p.id)) + 1 : 1;
    const novaProposta = {
      id: novoId,
      de: userAtual.email,
      para: userSelecionado.email,
      status: ehMatch ? "match" : "pending",
      createdAt: Date.now(),
      mensagem: ehMatch
        ? `🎯 Match encontrado! ${userAtual.nickname} e ${userSelecionado.nickname} podem trocar conhecimentos.`
        : `👋 ${userAtual.nickname} quer trocar: ${userAtual.ensina || "—"} por ${userAtual.aprende || "—"}.`
    };

    propostas.push(novaProposta);
    localStorage.setItem("propostasRecebidas", JSON.stringify(propostas));

    // Dispara evento para atualizar notificações
    document.dispatchEvent(new CustomEvent("propostaEnviada", { detail: novaProposta }));

    alert(ehMatch ? "🎯 É um MATCH!" : "✅ Proposta enviada com sucesso!");
  }

  // Atualiza users se o localStorage mudar noutra aba
  window.addEventListener("storage", () => {
    usersGuardados = JSON.parse(localStorage.getItem("users")) || [];
    userAtual = JSON.parse(localStorage.getItem("loggedInUser"));
    mostrarUsers(usersGuardados);
  });
});

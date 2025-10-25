document.addEventListener("DOMContentLoaded", () => {
  // -------------------------
  // ELEMENTOS DO DOM
  // -------------------------
  const mensagensDiv = document.getElementById("mensagens");
  const msgInput = document.getElementById("msgInput");
  const enviarMsg = document.getElementById("enviarMsg");
  const enviarArquivo = document.getElementById("enviarArquivo");
  const fileInput = document.getElementById("fileInput");
  const chatTempo = document.getElementById("chatTempo");
  const chatTitulo = document.getElementById("chatTitulo");
  const voltarPerfil = document.getElementById("voltarPerfil");

  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
  const chatId = localStorage.getItem("chatActiveId");
  let chats = JSON.parse(localStorage.getItem(`chats_${loggedInUser.email}`)) || [];
  let chatAtivo = chats.find(c => c.id == chatId);

  if (!chatAtivo) {
    alert("Nenhum chat ativo encontrado!");
    window.location.href = "perfil.html";
    return;
  }

  const outroEmail = chatAtivo.email || (chatAtivo.user1 === loggedInUser.email ? chatAtivo.user2 : chatAtivo.user1);

  // Nome do outro utilizador
  const allUsers = JSON.parse(localStorage.getItem("users")) || [];
  const outroUserObj = allUsers.find(u => u.email === outroEmail);
  const outroUserNome = outroUserObj ? outroUserObj.nickname || outroEmail : outroEmail;
  chatTitulo.textContent = `Chat com ${outroUserNome}`;

  // -------------------------
  // INICIALIZAÇÃO DO CHAT
  // -------------------------
  if (!chatAtivo.encerrar) chatAtivo.encerrar = { user1: false, user2: false, tempoPedido: null };
  if (chatAtivo.ativo === undefined) chatAtivo.ativo = true;
  if (chatAtivo.tempoRestanteUser1 === undefined) chatAtivo.tempoRestanteUser1 = 5 * 60;
  if (chatAtivo.tempoRestanteUser2 === undefined) chatAtivo.tempoRestanteUser2 = 5 * 60;
  if (!chatAtivo.turno) chatAtivo.turno = "user1";

  const euSouUser1 = chatAtivo.user1 === loggedInUser.email;

  // -------------------------
  // BOTÃO TERMINAR CHAT
  // -------------------------
  const terminarBtn = document.createElement("button");
  terminarBtn.textContent = "🛑 Terminar Chat";
  terminarBtn.style.marginRight = "100px";
  terminarBtn.style.background = "#ff4444";
  terminarBtn.style.color = "#fff";
  terminarBtn.style.border = "none";
  terminarBtn.style.padding = "4px 8px";
  terminarBtn.style.borderRadius = "6px";
  chatTempo.insertAdjacentElement("afterend", terminarBtn);

  terminarBtn.addEventListener("click", () => {
    if (!chatAtivo.ativo) return;

    if (euSouUser1) chatAtivo.encerrar.user1 = true;
    else chatAtivo.encerrar.user2 = true;

    if (!chatAtivo.encerrar.tempoPedido) chatAtivo.encerrar.tempoPedido = Date.now();

    salvarChats();

    // Atualizar chat do outro utilizador
    let outrosChats = JSON.parse(localStorage.getItem(`chats_${outroEmail}`)) || [];
    let chatDoOutro = outrosChats.find(c =>
      (c.user1 === loggedInUser.email && c.user2 === outroEmail) ||
      (c.user2 === loggedInUser.email && c.user1 === outroEmail) ||
      c.email === loggedInUser.email
    );
    if (chatDoOutro) {
      chatDoOutro.encerrar = chatAtivo.encerrar;
      chatDoOutro.ativo = chatAtivo.ativo;
      const idx = outrosChats.findIndex(c => c.id === chatDoOutro.id);
      outrosChats[idx] = chatDoOutro;
      localStorage.setItem(`chats_${outroEmail}`, JSON.stringify(outrosChats));
    }

    verificarEncerramento();

    alert("Pedido para terminar enviado. O chat encerrará quando o outro também confirmar, ou após 15 minutos.");
  });

  // -------------------------
  // FUNÇÃO BLOQUEAR CHAT
  // -------------------------
  function bloquearChat() {
    msgInput.disabled = true;
    enviarMsg.disabled = true;
    enviarArquivo.disabled = true;
    terminarBtn.disabled = true;
  }

  // -------------------------
  // FUNÇÕES DE MENSAGENS
  // -------------------------
  function atualizarMensagens() {
    mensagensDiv.innerHTML = "";
    chatAtivo.mensagens.forEach(msg => {
      const div = document.createElement("div");
      const nomeAutor = msg.de === loggedInUser.email ? "Tu" : outroUserNome;
      div.classList.add("mensagem", msg.de === loggedInUser.email ? "minha" : "dele");
      div.innerHTML = `
        <strong>${nomeAutor}:</strong>
        ${msg.tipo === "texto" ? `<p>${msg.conteudo}</p>` : `<p><a href="${msg.conteudo}" download>📎 Ficheiro</a></p>`}
        <span class="hora">${new Date(msg.hora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>`;
      mensagensDiv.appendChild(div);
    });
    mensagensDiv.scrollTop = mensagensDiv.scrollHeight;
  }

  function enviarMensagem() {
    if (!chatAtivo.ativo) return alert("O chat terminou!");
    const texto = msgInput.value.trim();
    if (!texto) return;

    const novaMsg = { de: loggedInUser.email, tipo: "texto", conteudo: texto, hora: new Date().toISOString() };

    // Atualiza o chat do remetente
    chatAtivo.mensagens.push(novaMsg);
    salvarChats();

    // Atualiza o chat do destinatário
    const outroChats = JSON.parse(localStorage.getItem(`chats_${outroEmail}`)) || [];
    const chatDoOutro = outroChats.find(c =>
      (c.user1 === loggedInUser.email && c.user2 === outroEmail) ||
      (c.user2 === loggedInUser.email && c.user1 === outroEmail) ||
      c.email === loggedInUser.email
    );
    if (chatDoOutro) {
      chatDoOutro.mensagens.push(novaMsg);
      const idx = outroChats.findIndex(c => c.id === chatDoOutro.id);
      outroChats[idx] = chatDoOutro;
      localStorage.setItem(`chats_${outroEmail}`, JSON.stringify(outroChats));
    }

    msgInput.value = "";
    atualizarMensagens();
  }

  enviarMsg.addEventListener("click", enviarMensagem);
  msgInput.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      enviarMensagem();
    }
  });

  enviarArquivo.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", e => {
    if (!chatAtivo.ativo) return alert("O chat terminou!");
    const ficheiro = e.target.files[0];
    if (!ficheiro) return;
    if (ficheiro.size > 2 * 1024 * 1024) return alert("Ficheiro demasiado grande!");

    const reader = new FileReader();
    reader.onload = () => {
      chatAtivo.mensagens.push({
        de: loggedInUser.email,
        tipo: "ficheiro",
        conteudo: reader.result,
        hora: new Date().toISOString()
      });
      atualizarMensagens();
      salvarChats();
    };
    reader.readAsDataURL(ficheiro);
  });

  // -------------------------
  // INTERVALO DE TEMPO
  // -------------------------
  let inicio = Date.now();
  let intervalo = setInterval(() => {
    if (!chatAtivo.ativo) {
      clearInterval(intervalo);
      chatTempo.textContent = "⏰ Chat terminado!";
      bloquearChat();
      return;
    }

    const agora = Date.now();
    const decorrido = Math.floor((agora - inicio) / 1000);
    inicio = agora;

    if (chatAtivo.turno === "user1" && chatAtivo.tempoRestanteUser1 > 0) {
      chatAtivo.tempoRestanteUser1 -= decorrido;
    } else if (chatAtivo.turno === "user2" && chatAtivo.tempoRestanteUser2 > 0) {
      chatAtivo.tempoRestanteUser2 -= decorrido;
    }

    chatAtivo.tempoRestanteUser1 = Math.max(chatAtivo.tempoRestanteUser1, 0);
    chatAtivo.tempoRestanteUser2 = Math.max(chatAtivo.tempoRestanteUser2, 0);

    chatTempo.textContent = `🕒 ${outroUserNome}: ${Math.floor(chatAtivo.tempoRestanteUser1 / 60)}:${(chatAtivo.tempoRestanteUser1 % 60).toString().padStart(2, "0")} | ${loggedInUser.nickname || loggedInUser.email}: ${Math.floor(chatAtivo.tempoRestanteUser2 / 60)}:${(chatAtivo.tempoRestanteUser2 % 60).toString().padStart(2, "0")}`;

    verificarEncerramento();
    salvarChats();
  }, 1000);

  // -------------------------
  // FUNÇÃO VERIFICAR ENCERRAMENTO
  // -------------------------
  function verificarEncerramento() {
    const agora = Date.now();
    const tempoLimite = 15 * 60 * 1000;
    const ambosConfirmaram = chatAtivo.encerrar.user1 && chatAtivo.encerrar.user2;
    const tempoEsgotado = chatAtivo.encerrar.tempoPedido && agora - chatAtivo.encerrar.tempoPedido >= tempoLimite;

    const deveEncerrar =
      ambosConfirmaram ||
      tempoEsgotado ||
      (chatAtivo.tempoRestanteUser1 <= 0 && chatAtivo.turno === "user1") ||
      (chatAtivo.tempoRestanteUser2 <= 0 && chatAtivo.turno === "user2");

    if (deveEncerrar && chatAtivo.ativo) {
      chatAtivo.ativo = false;
      chatTempo.textContent = "⏰ Chat terminado!";
      bloquearChat();
      clearInterval(intervalo);
      salvarChats();

      // Atualiza o outro lado
      const outrosChats = JSON.parse(localStorage.getItem(`chats_${outroEmail}`)) || [];
      const chatOutro = outrosChats.find(c =>
        (c.user1 === loggedInUser.email && c.user2 === outroEmail) ||
        (c.user2 === loggedInUser.email && c.user1 === outroEmail) ||
        c.email === loggedInUser.email
      );
      if (chatOutro) {
        chatOutro.ativo = false;
        chatOutro.encerrar = chatAtivo.encerrar;
        localStorage.setItem(`chats_${outroEmail}`, JSON.stringify(outrosChats));
      }

      mostrarModalAvaliacao();
    }
  }

  // -------------------------
  // FUNÇÃO SALVAR CHATS
  // -------------------------
  function salvarChats() {
    const idx = chats.findIndex(c => c.id === chatAtivo.id);
    if (idx !== -1) chats[idx] = chatAtivo;
    localStorage.setItem(`chats_${loggedInUser.email}`, JSON.stringify(chats));
  }

  // -------------------------
  // MODAL DE AVALIAÇÃO
  // -------------------------
  function mostrarModalAvaliacao() {
    const modal = document.getElementById("modalAvaliacao");
    const nomeOutroSpan = document.getElementById("nomeOutro");
    const estrelas = document.querySelectorAll(".estrela");
    const btnFinalizar = document.getElementById("btnFinalizarAvaliacao");
    const btnFavorito = document.getElementById("btnFavorito");

    nomeOutroSpan.textContent = outroUserNome;
    modal.classList.remove("hidden");

    localStorage.setItem("avaliacaoPendente", JSON.stringify({ de: loggedInUser.email, para: outroEmail }));

    let avaliacao = 0;
    estrelas.forEach(e => e.replaceWith(e.cloneNode(true)));
    const novasEstrelas = document.querySelectorAll(".estrela");
    novasEstrelas.forEach((estrela, idx) => {
      estrela.addEventListener("click", () => {
        avaliacao = idx + 1;
        novasEstrelas.forEach((e, i) => e.textContent = i < avaliacao ? "⭐" : "☆");
      });
    });

    btnFavorito.onclick = () => {
      const favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
      if (favoritos.some(f => f.de === loggedInUser.email && f.email === outroEmail)) {
        alert("⚠️ Este utilizador já está nos teus favoritos!");
        return;
      }
      favoritos.push({ de: loggedInUser.email, email: outroEmail, nome: outroUserNome });
      localStorage.setItem("favoritos", JSON.stringify(favoritos));
      btnFavorito.textContent = "💛 Adicionado!";
      btnFavorito.disabled = true;
    };

    btnFinalizar.onclick = () => {
      const users = JSON.parse(localStorage.getItem("users")) || [];
      const outro = users.find(u => u.email === outroEmail);
      const eu = users.find(u => u.email === loggedInUser.email);

      if (avaliacao === 0) {
        if (!confirm("Confirma a intenção de dar zero estrelas? Esta avaliação não contará para as trocas.")) return;
        modal.classList.add("hidden");
        setTimeout(() => window.location.href = "perfil.html", 100);
        return;
      }

      if (outro) {
        outro.totalAvaliacoes = (outro.totalAvaliacoes || 0) + avaliacao;
        outro.numAvaliacoes = (outro.numAvaliacoes || 0) + 1;
        outro.mediaAvaliacoes = parseFloat((outro.totalAvaliacoes / outro.numAvaliacoes).toFixed(1));
        outro.numTrocas = (outro.numTrocas || 0) + 1;
      }
      if (eu) eu.numTrocas = (eu.numTrocas || 0) + 1;

      localStorage.removeItem("avaliacaoPendente");
      localStorage.setItem("users", JSON.stringify(users));
      modal.classList.add("hidden");
      setTimeout(() => window.location.href = "perfil.html", 100);
    };
  }

  atualizarMensagens();
  voltarPerfil.addEventListener("click", () => window.location.href = "perfil.html");
});

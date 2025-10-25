document.addEventListener("DOMContentLoaded", () => {

  // --------- UTILIZADOR LOGADO ----------
  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
  if (!loggedInUser) {
    alert("Precisas estar logado para ver o perfil.");
    window.location.href = "login.html";
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];

  function updateUserData(updatedUser) {
    const idx = users.findIndex(u => u.email === updatedUser.email);
    if (idx !== -1) users[idx] = updatedUser;
    else users.push(updatedUser);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("loggedInUser", JSON.stringify(updatedUser));
  }

  // --------- PERFIL ----------
  const perfilImagem = document.getElementById("perfilImagem");
  const perfilNickname = document.getElementById("perfilNickname");
  const perfilEmail = document.getElementById("perfilEmail");
  const perfilCoins = document.getElementById("perfilCoins");
  const perfilTrocas = document.getElementById("perfilTrocas");
  const perfilAvaliacao = document.getElementById("perfilAvaliacao");
  const inputEnsina = document.getElementById("inputEnsina");
  const inputAprende = document.getElementById("inputAprende");
  const perfilCurso = document.getElementById("perfilCurso");

  perfilImagem.src = loggedInUser.avatar || "../img/avatars/avatar1.png";
  perfilNickname.textContent = loggedInUser.nickname || "Sem nickname";
  perfilEmail.textContent = loggedInUser.email;
  perfilCoins.textContent = loggedInUser.coins ?? 5;
  perfilTrocas.textContent = loggedInUser.trocasEnsina ?? 0;
  perfilAvaliacao.textContent = (loggedInUser.mediaAvaliacoes ?? 0).toFixed(1);
  inputEnsina.value = loggedInUser.ensina || "";
  inputAprende.value = loggedInUser.aprende || "";
  perfilCurso.textContent = loggedInUser.curso || "—";

  // --------- NOTAS ----------
  const tabs = document.getElementById("notasTabs");
  const novaBtn = document.getElementById("novaNota");
  const textarea = document.getElementById("notaConteudo");

  if (tabs && novaBtn && textarea) {
    let notas = JSON.parse(localStorage.getItem(`notas_${loggedInUser.email}`)) || [];
    
    // Se não houver notas, cria uma inicial
    if (notas.length === 0) notas.push({ id: Date.now(), titulo: "Nota 1", conteudo: "" });
    
    let ativa = notas.length > 0 ? notas[0].id : null;

    function guardarNotas() {
      localStorage.setItem(`notas_${loggedInUser.email}`, JSON.stringify(notas));
    }

    function renderTabs() {
      tabs.innerHTML = "";
      notas.forEach(n => {
        const btn = document.createElement("button");
        btn.textContent = n.titulo;
        btn.classList.toggle("ativa", n.id === ativa);
        btn.addEventListener("click", () => {
          ativa = n.id;
          textarea.value = n.conteudo;
          renderTabs();
        });
        tabs.appendChild(btn);
      });
    }

    textarea.addEventListener("input", () => {
      const nota = notas.find(n => n.id === ativa);
      if (nota) {
        nota.conteudo = textarea.value;
        guardarNotas();
      }
    });

    novaBtn.addEventListener("click", () => {
      const titulo = prompt("Nome da nova nota:");
      if (!titulo) return;
      const nova = { id: Date.now(), titulo, conteudo: "" };
      notas.push(nova);
      ativa = nova.id;
      guardarNotas();
      renderTabs();
      textarea.value = "";
    });

    renderTabs();
    textarea.value = ativa ? notas.find(n => n.id === ativa)?.conteudo || "" : "";
  }

  // --------- CALENDÁRIO ----------
  const btnCalendario = document.getElementById("toggleCalendarioBtn");
  if (btnCalendario) btnCalendario.addEventListener("click", () => window.location.href = "calendario.html");

  // --------- NOTIFICAÇÕES E CHAT ----------
  const notifBtn = document.getElementById("notifBtn");
  const notifDropdown = document.getElementById("notifDropdown");
  const notifCount = document.getElementById("notifCount");
  const notifList = document.getElementById("notifList");
  const notifEmpty = document.getElementById("notifEmpty");

  const chatBtn = document.getElementById("chatBtn");
  const chatDropdown = document.getElementById("chatDropdown");
  const chatCount = document.getElementById("chatCount");
  const chatList = document.getElementById("chatList");
  const chatEmpty = document.getElementById("chatEmpty");

  function renderNotifs() {
    if (!notifList || !loggedInUser) return;
    const propostasRecebidas = JSON.parse(localStorage.getItem("propostasRecebidas")) || [];
    const minhasNotifs = propostasRecebidas.filter(p => p.para === loggedInUser.email && (p.status === "pending" || p.status === "match"));
    
    notifList.innerHTML = "";
    if (minhasNotifs.length === 0) {
      notifEmpty.style.display = "block";
      notifCount.textContent = "0";
      return;
    }
    notifEmpty.style.display = "none";
    notifCount.textContent = minhasNotifs.length;

    minhasNotifs.forEach(p => {
      const li = document.createElement("li");
      const remetente = users.find(u => u.email === p.de)?.nickname || p.de;
      const titulo = p.status === "match"
        ? `🎯 <strong>${remetente}</strong> e tu fizeram um MATCH!`
        : `👋 <strong>${remetente}</strong> enviou-te uma proposta de troca:`;
      li.innerHTML = `${titulo}<br><em>${p.mensagem || ""}</em><br>
                      <button class="btn-aceitar">Aceitar</button>
                      <button class="btn-recusar">Recusar</button>`;
      li.querySelector(".btn-aceitar").addEventListener("click", () => responderProposta(p.id, true));
      li.querySelector(".btn-recusar").addEventListener("click", () => responderProposta(p.id, false));
      notifList.appendChild(li);
    });
  }

  function renderChats() {
    if (!chatList || !loggedInUser) return;
    const chats = JSON.parse(localStorage.getItem(`chats_${loggedInUser.email}`)) || [];
    chatList.innerHTML = "";
    if (chats.length === 0) {
      chatEmpty.style.display = "block";
      chatCount.textContent = "0";
      return;
    }
    chatEmpty.style.display = "none";
    chatCount.textContent = chats.length;
    chats.forEach(c => {
      const li = document.createElement("li");
      li.textContent = c.nome || c.email || "Chat ativo";
      li.classList.add("chat-item");
      li.addEventListener("click", () => {
        localStorage.setItem("chatActiveId", c.id);
        window.location.href = "chat.html";
      });
      chatList.appendChild(li);
    });
  }

  function responderProposta(id, aceitar) {
    const propostas = JSON.parse(localStorage.getItem("propostasRecebidas")) || [];
    const proposta = propostas.find(p => p.id === id);
    if (!proposta) return;

    const outroEmail = proposta.de;
    const outroNome = users.find(u => u.email === outroEmail)?.nickname || outroEmail;
    const meuNome = loggedInUser.nickname || loggedInUser.email;

    const chatKey1 = `chats_${loggedInUser.email}`;
    const chatKey2 = `chats_${outroEmail}`;
    let meusChats = JSON.parse(localStorage.getItem(chatKey1)) || [];
    let outrosChats = JSON.parse(localStorage.getItem(chatKey2)) || [];

    if (aceitar) {
      proposta.status = "accepted";
      if (!meusChats.some(c => c.email === outroEmail)) {
        const chatId = Date.now();
        meusChats.push({ id: chatId, email: outroEmail, nome: outroNome, mensagens: [] });
        outrosChats.push({ id: chatId, email: loggedInUser.email, nome: meuNome, mensagens: [] });
      }
      localStorage.setItem(chatKey1, JSON.stringify(meusChats));
      localStorage.setItem(chatKey2, JSON.stringify(outrosChats));
    } else {
      proposta.status = "rejected";
    }

    localStorage.setItem("propostasRecebidas", JSON.stringify(propostas));
    renderNotifs();
    renderChats();
  }

  renderNotifs();
  renderChats();

  window.addEventListener("storage", () => {
    renderNotifs();
    renderChats();
  });
  window.addEventListener("propostaEnviada", () => {
    renderNotifs();
    renderChats();
  });

  notifBtn?.addEventListener("click", () => notifDropdown.classList.toggle("hidden"));
  chatBtn?.addEventListener("click", () => chatDropdown.classList.toggle("hidden"));

  // --------- Saudação e Logout ----------
  const userGreeting = document.getElementById("userGreeting");
  if (userGreeting) {
    userGreeting.innerHTML = `Olá, ${loggedInUser.nickname || "Utilizador"}! <a href="#" id="logoutLink">Sair</a>`;
    document.getElementById("logoutLink").addEventListener("click", e => {
      e.preventDefault();
      loggedInUser.status = "offline";
      const idx = users.findIndex(u => u.email === loggedInUser.email);
      if (idx !== -1) users[idx] = loggedInUser;
      localStorage.setItem("users", JSON.stringify(users));
      localStorage.removeItem("loggedInUser");
      window.location.href = "login.html";
    });
  }

  // --------- Data de hoje ----------
  const dataHojeElem = document.getElementById("dataHoje");
  if (dataHojeElem) {
    const hoje = new Date();
    const options = { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' };
    dataHojeElem.textContent = hoje.toLocaleDateString('pt-PT', options);
  }

});

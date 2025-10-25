document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formRegistro");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault(); // evita reload da página

    // Captura os dados do formulário
    const nickname = document.getElementById("nickname").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const sexo = document.getElementById("sexo").value;
    const ensina = document.getElementById("ensina").value.trim();
    const aprende = document.getElementById("aprende").value.trim();

    // Validações
    if (!nickname) {
      alert("O nickname é obrigatório!");
      return;
    }

    if (!email) {
      alert("O email é obrigatório!");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Por favor, insira um email válido!");
      return;
    }

    if (!password) {
      alert("A password é obrigatória!");
      return;
    }

    if (password.length < 8) {
      alert("A password deve ter pelo menos 8 caracteres!");
      return;
    }

    // Cria objeto do utilizador
    const novoUser = { 
      nickname, 
      email, 
      password,  
      sexo, 
      ensina, 
      aprende,
      status: "offline",
      coins: 5,
      trocas: 0,
      mediaAvaliacoes: 0,
      avatar: ""
    };

    // Lê os utilizadores existentes no localStorage
    const usersGuardados = JSON.parse(localStorage.getItem("users")) || [];

    // Adiciona o novo utilizador
    usersGuardados.push(novoUser);

    // Guarda no localStorage
    localStorage.setItem("users", JSON.stringify(usersGuardados));

    alert("Utilizador registado com sucesso! 🙌");

    // Redireciona para a página de login
    window.location.href = "login.html";
  });
});

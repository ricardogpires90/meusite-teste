document.addEventListener("DOMContentLoaded", () => {
  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
  const users = JSON.parse(localStorage.getItem("users")) || [];

  function gerarRanking(campo, listaId, posicaoId, decimais = 0) {
    const lista = document.getElementById(listaId);
    const posicao = document.getElementById(posicaoId);

    if (!lista || !posicao) return;

    // Ordena do maior para menor
    const sorted = [...users].sort((a, b) => (b[campo] || 0) - (a[campo] || 0));
    lista.innerHTML = "";

    sorted.slice(0, 5).forEach(u => {
      const valor = decimais > 0 ? (u[campo] || 0).toFixed(decimais) : (u[campo] || 0);
      const li = document.createElement("li");
      li.textContent = `${u.nickname} — ${valor}`;
      lista.appendChild(li);
    });

    // Posição do user logado
    if (loggedInUser) {
      const rankIndex = sorted.findIndex(u => u.email === loggedInUser.email);
      if (rankIndex !== -1) {
        const valor = decimais > 0 ? (loggedInUser[campo] || 0).toFixed(decimais) : (loggedInUser[campo] || 0);
        posicao.textContent = `A tua posição: ${rankIndex + 1} (${valor})`;
      }
    }
  }
  const posicaoEnsina = document.getElementById("posicaoEnsina");
posicaoEnsina.innerHTML = "Tu estás em <strong>12º lugar</strong> com 320 pontos!";

  gerarRanking("trocasEnsina", "listaEnsina", "posicaoEnsina");
  gerarRanking("trocasAprende", "listaAprende", "posicaoAprende");
  gerarRanking("mediaAvaliacoes", "listaAvaliacao", "posicaoAvaliacao", 1);
});


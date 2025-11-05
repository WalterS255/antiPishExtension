document.getElementById("analyze").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // En el MVP simulamos una evaluación con puntuación aleatoria
  const score = Math.random();

  let message = "";
  if (score < 0.3) {
    message = "⚠️ Página potencialmente maliciosa";
  } else if (score < 0.7) {
    message = "⚠️ Página sospechosa, verifique fuente";
  } else {
    message = "✅ Página segura";
  }

  document.getElementById("result").textContent = message;
});

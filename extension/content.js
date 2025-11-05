// content.js
(function() {
  // helper: cuenta inputs sensibles
  function countInputs() {
    try {
      const inputs = Array.from(document.querySelectorAll('input'));
      return inputs.filter(i => {
        const t = (i.type || "").toLowerCase();
        return t === "password" || t === "email" || t === "tel" || t === "text";
      }).length;
    } catch (e) {
      return 0;
    }
  }

  // helper: extrae texto visible
  function getVisibleText() {
    try {
      return document.body.innerText || "";
    } catch (e) {
      return "";
    }
  }

  // heuristica de dominio "raro"
  function domainLooksWeird(host) {
    // marca dominios con numeros en el nombre o guiones multiples o muchos subdominios
    const parts = host.split('.');
    const main = parts.slice(0, parts.length - 2).concat(parts.slice(-2, -1))[0] || host;
    const hasDigits = /\d/.test(main);
    const manyHyphens = (main.match(/-/g) || []).length >= 2;
    const manyParts = parts.length >= 4;
    return hasDigits || manyHyphens || manyParts;
  }

  // listener para mensaje desde popup
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === "ANALYZE") {
      const url = window.location.href;
      const host = window.location.hostname || "";
      const text = getVisibleText().toLowerCase();
      const keywords = ["oferta", "gratis", "promocion", "boleto", "ticket", "asegura", "aseguro", "seguro", "pagar", "transferir", "premio"];
      let keywordCount = 0;
      for (const k of keywords) {
        if (text.includes(k)) keywordCount++;
      }
      const inputCount = countInputs();
      const domainBad = domainLooksWeird(host);

      // score simple: sumar factores de riesgo
      let score = 0;
      if (keywordCount >= 2) score += 0.4;
      if (inputCount >= 2) score += 0.3;
      if (domainBad) score += 0.4;

      // clasificacion
      let label = "safe";
      if (score >= 0.7) label = "bad";
      else if (score >= 0.3) label = "warn";

      const reasons = [];
      if (keywordCount >= 2) reasons.push("Palabras clave sospechosas");
      if (inputCount >= 2) reasons.push("Formulario con varios campos");
      if (domainBad) reasons.push("Dominio con caracteristicas sospechosas");

      sendResponse({ url, host, score: Math.round(score*100), label, reasons });
      return true; // indica que se respondera asincronamente
    }
  });

})();

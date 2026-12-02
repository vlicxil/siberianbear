// Точка интеграции с нативным приложением.
// Название и формат bridge нужно согласовать с Android/iOS-разработчиком.
export const nativeBridge = {
  isAvailable() {
    return Boolean(window.SiberianBearApp);
  },

  send(event, payload = {}) {
    if (this.isAvailable()) {
      window.SiberianBearApp.postMessage(JSON.stringify({ event, payload }));
      return true;
    }
    // Если страница открыта в iframe внутри приложения-хоста,
    // сообщения уходят родительскому окну.
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ source: "siberian-bear", event, payload }, "*");
      return true;
    }
    console.info("[WebView bridge demo]", event, payload);
    return false;
  },

  requestClose() {
    return this.send("closeGame");
  }
};

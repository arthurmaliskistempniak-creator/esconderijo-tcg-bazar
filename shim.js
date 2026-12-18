/* Compatibilidade de navegador/mobile. Carrega antes do app.
   Não bloqueia menu de contexto, seleção nem gestos de formulário. */
(function () {
  var w = window, d = document;
  if (!Array.prototype.at) Array.prototype.at = function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this[i]; };
  if (!Object.fromEntries) Object.fromEntries = function (it) { var o = {}; for (var e of it) o[e[0]] = e[1]; return o; };
  if (!String.prototype.replaceAll) String.prototype.replaceAll = function (a, b) { return this.split(a).join(b); };
  if (!w.structuredClone) w.structuredClone = function (o) { return JSON.parse(JSON.stringify(o)); };
  if (!w.crypto) w.crypto = {};
  if (!w.crypto.randomUUID) w.crypto.randomUUID = function () {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  };
  if (!d.querySelector('meta[name=viewport]')) {
    var m = d.createElement('meta'); m.name = 'viewport'; m.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
    d.head.appendChild(m);
  }
  function vh() { d.documentElement.style.setProperty('--vh', (w.innerHeight * 0.01) + 'px'); }
  vh(); w.addEventListener('resize', vh); w.addEventListener('orientationchange', vh);
})();

/* Eseguito subito nell'<head>: abilita lo stile "js" e le animazioni solo se l'utente non ha chiesto di ridurle. */
(function (d) {
  var h = d.documentElement;
  h.className = h.className.replace('no-js', 'js');
  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    h.className += ' anim';
  }
})(document);

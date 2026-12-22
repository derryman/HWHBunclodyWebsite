(function () {
  var button = document.querySelector('.burger'), menu = document.getElementById('menu'), group = menu.querySelector('details');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Close' : 'Menu';
    if (open) group.open = true;
  }
  button.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menu.classList.contains('open')) { setMenu(false); button.focus(); }
    else if (group.open) { group.open = false; group.querySelector('summary').focus(); }
  });
  document.addEventListener('click', function (e) {
    if (!menu.classList.contains('open') && !group.contains(e.target)) group.open = false;
  });
})();

/* Club sponsors: the businesses with signs around the pitch.
   One line per sponsor. Put logo files in assets/sponsors/.
     name: business name (always needed)
     logo: file name in assets/sponsors/ (leave out to show the name as text)
     link: website address (leave out if they have none)
   Example:
     {name: 'Business name', logo: 'business-name.png', link: 'https://www.example.ie'},
   The carousel stays hidden until there is at least one sponsor here. */
var CLUB_SPONSORS = [
];

(function () {
  var box = document.getElementById('sponsor-strip');
  if (!box || !CLUB_SPONSORS.length) return;
  var track = box.querySelector('.strip-track');
  var view = box.querySelector('.strip-view');
  var button = box.querySelector('button');

  function makeList(isCopy) {
    var list = document.createElement('ul');
    CLUB_SPONSORS.forEach(function (s) {
      var item = document.createElement('li');
      var inner = document.createElement(s.link ? 'a' : 'span');
      if (s.link) {
        inner.href = s.link;
        inner.target = '_blank';
        inner.rel = 'noopener sponsored';
        if (isCopy) inner.tabIndex = -1;
      }
      if (s.logo) {
        var img = document.createElement('img');
        img.src = 'assets/sponsors/' + encodeURIComponent(s.logo);
        img.alt = s.name;
        img.onerror = function () { inner.textContent = s.name; };
        inner.appendChild(img);
      } else {
        inner.textContent = s.name;
      }
      item.appendChild(inner);
      list.appendChild(item);
    });
    if (isCopy) {
      list.setAttribute('aria-hidden', 'true');
      list.className = 'copy';
    }
    return list;
  }

  var first = makeList(false);
  track.appendChild(first);
  box.hidden = false;

  /* Copies fill the row so the loop has no gap. Slide by exactly one list. */
  function fill() {
    track.querySelectorAll('.copy').forEach(function (c) { c.remove(); });
    var width = first.getBoundingClientRect().width;
    var copies = Math.ceil(view.clientWidth / width);
    for (var i = 0; i < copies; i++) track.appendChild(makeList(true));
    track.style.setProperty('--slide', -width + 'px');
    track.style.animationDuration = width / 45 + 's';
  }
  fill();
  var lastWidth = view.clientWidth;
  window.addEventListener('resize', function () {
    if (view.clientWidth !== lastWidth) { lastWidth = view.clientWidth; fill(); }
  });

  button.addEventListener('click', function () {
    var paused = box.classList.toggle('paused');
    button.textContent = paused ? 'Play' : 'Pause';
  });
})();

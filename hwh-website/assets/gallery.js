/* Photo gallery.
   Each folder inside the club's Google Drive gallery folder is shown as an album.
   To set up: share the main folder as "Anyone with the link: Viewer", then fill in the two values below.
   The key is visible to visitors, so in Google Cloud limit it to the Google Drive API and to this website's address. */
(function () {
  var FOLDER_ID = '1tz8TVy9HO_lCOoJT4qSva6qvnNTLGsUW';
  var API_KEY = 'AIzaSyDRSBEIFahl1a9H7Q6aHLUe31EubDAE4aU';

  var FOLDER = 'application/vnd.google-apps.folder';
  var root = document.getElementById('gallery');
  var heading = document.getElementById('gallery-title');
  var back = document.getElementById('gallery-back');
  var viewer = document.getElementById('viewer');
  var picture = viewer.querySelector('img');
  var count = viewer.querySelector('p');
  var albums = null, photos = [], current = 0, showing = 0;

  function list(query, order, limit) {
    var found = [];
    function page(token) {
      var params = new URLSearchParams({
        key: API_KEY, q: query + ' and trashed = false', orderBy: order, pageSize: limit || 1000,
        fields: 'nextPageToken, files(id, name, createdTime)',
        supportsAllDrives: true, includeItemsFromAllDrives: true
      });
      if (token) params.set('pageToken', token);
      return fetch('https://www.googleapis.com/drive/v3/files?' + params).then(function (reply) {
        if (!reply.ok) throw new Error('Google Drive answered ' + reply.status);
        return reply.json();
      }).then(function (data) {
        found = found.concat(data.files);
        return data.nextPageToken && !limit ? page(data.nextPageToken) : found;
      });
    }
    return page();
  }
  function images(folder, limit) {
    return list("'" + folder + "' in parents and mimeType contains 'image/'", limit ? 'createdTime' : 'name_natural', limit);
  }
  function source(photo, width) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(photo.id) + '&sz=w' + width; }

  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }
  function image(photo, alt) {
    var img = make('img');
    img.alt = alt; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer'; img.src = source(photo, 600);
    return img;
  }
  function message(text) { root.replaceChildren(make('p', '', text)); }

  function showAlbums() {
    heading.textContent = 'Photo albums';
    back.hidden = true;
    if (!albums.length) return message('No albums yet.');
    var grid = make('div', 'gal albums');
    albums.forEach(function (album) {
      var link = make('a'), cover = make('span', 'cover');
      link.href = '#' + album.id;
      link.append(cover, make('b', '', album.name));
      grid.append(link);
      images(album.id, 1).then(function (first) { if (first[0]) cover.append(image(first[0], '')); }).catch(function () {});
    });
    root.replaceChildren(grid);
  }

  function showAlbum(album, turn) {
    heading.textContent = album.name;
    back.hidden = false;
    message('Loading photos…');
    return images(album.id).then(function (found) {
      if (turn !== showing) return;
      photos = found;
      if (!photos.length) return message('No photos in this album yet.');
      var grid = make('div', 'gal');
      photos.forEach(function (photo, i) {
        var button = make('button');
        button.type = 'button';
        button.append(image(photo, album.name + ', photo ' + (i + 1) + ' of ' + photos.length));
        button.addEventListener('click', function () { open(i); });
        grid.append(button);
      });
      root.replaceChildren(grid);
    });
  }

  function route() {
    var turn = ++showing, id = location.hash.slice(1);
    // only folders inside the club's own gallery can be opened
    var album = albums.find(function (a) { return a.id === id; });
    if (viewer.open) viewer.close();
    if (album) showAlbum(album, turn).catch(function () { if (turn === showing) failed(); });
    else showAlbums();
  }
  function failed() { message('The photos can\'t be loaded right now. Please try again later.'); }

  function open(i) {
    current = (i + photos.length) % photos.length;
    picture.src = source(photos[current], 1600);
    picture.alt = heading.textContent + ', photo ' + (current + 1);
    count.textContent = (current + 1) + ' of ' + photos.length;
    if (!viewer.open) viewer.showModal();
  }
  viewer.querySelector('.prev').addEventListener('click', function () { open(current - 1); });
  viewer.querySelector('.next').addEventListener('click', function () { open(current + 1); });
  viewer.querySelector('.close').addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', function () { picture.removeAttribute('src'); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') open(current - 1);
    if (e.key === 'ArrowRight') open(current + 1);
  });

  if (!API_KEY) return message('Photo albums are coming soon.');
  message('Loading albums…');
  list("'" + FOLDER_ID + "' in parents and mimeType = '" + FOLDER + "'", 'createdTime desc').then(function (found) {
    albums = found;
    route();
    window.addEventListener('hashchange', function () { route(); heading.focus(); });
  }).catch(failed);
})();

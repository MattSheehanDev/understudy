(function () {
  var apps = [
    { name: "YouTube", id: "111299001912", color: "#ff0000", mark: '<svg viewBox="0 0 64 46" width="70" height="50"><rect x="3" y="3" width="58" height="40" rx="12" fill="#fff"/><polygon points="27,14 27,32 43,23" fill="#ff0000"/></svg>' },
    { name: "Netflix", id: "3201907018807", color: "#141414", mark: '<svg viewBox="0 0 48 48" width="52" height="52"><path fill="#e50914" d="M10 4h8l12 28V4h8v40h-8L18 16v28h-8z"/></svg>' },
    { name: "Disney+", id: "3201901017640", color: "#0b1f6e", mark: '<svg viewBox="0 0 72 40" width="78" height="44"><text x="36" y="28" text-anchor="middle" fill="#fff" font-family="Helvetica,Arial,sans-serif" font-size="22" font-weight="700">D+</text></svg>' },
    { name: "Prime Video", id: "3201910019365", color: "#1399ff", mark: '<svg viewBox="0 0 72 40" width="78" height="44"><text x="36" y="22" text-anchor="middle" fill="#fff" font-family="Helvetica,Arial,sans-serif" font-size="16" font-weight="700">prime</text><path d="M18 28c8 7 28 7 36 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>' },
    { name: "Apple TV", id: "3201807016597", color: "#111111", mark: '<svg viewBox="0 0 48 48" width="48" height="48"><rect x="6" y="10" width="36" height="24" rx="4" fill="none" stroke="#fff" stroke-width="3"/><polygon points="21,17 21,27 31,22" fill="#fff"/></svg>' },
    { name: "Hulu", id: "3201601007625", color: "#1ce783", mark: '<svg viewBox="0 0 64 32" width="74" height="36"><text x="32" y="24" text-anchor="middle" fill="#04140c" font-family="Helvetica,Arial,sans-serif" font-size="22" font-weight="700">hulu</text></svg>' },
    { name: "Spotify", id: "3201606009684", color: "#121212", mark: '<svg viewBox="0 0 48 48" width="52" height="52"><circle cx="24" cy="24" r="20" fill="#1db954"/><path d="M14 20c8-3 16-2 20 1M15 25c6-2 13-1 16 1M16 30c5-1 9-1 12 1" fill="none" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/></svg>' },
    { name: "Starz", id: "3201506003227", color: "#000000", mark: '<svg viewBox="0 0 72 32" width="80" height="36"><text x="36" y="23" text-anchor="middle" fill="#ffffff" font-family="Helvetica,Arial,sans-serif" font-size="18" font-weight="700">STARZ</text></svg>' }
  ];

  var index = 0;
  var row = document.getElementById("apps");
  var buttons = apps.map(function (app, i) {
    var button = document.createElement("button");
    var face = document.createElement("span");
    var label = document.createElement("span");
    button.className = i === 0 ? "tile focus" : "tile";
    button.type = "button";
    face.className = "face";
    face.style.backgroundColor = app.color;
    face.innerHTML = app.mark;
    label.className = "label";
    label.textContent = app.name;
    button.appendChild(face);
    button.appendChild(label);
    button.addEventListener("click", function () {
      launch(i);
    });
    row.appendChild(button);
    return button;
  });

  function paint() {
    buttons.forEach(function (button, i) {
      button.className = i === index ? "tile focus" : "tile";
    });
  }

  function setStatus(text) {
    document.getElementById("status").textContent = text;
  }

  function launch(i) {
    index = i;
    paint();
    var app = apps[i];
    if (window.tizen && tizen.application && tizen.application.launch) {
      setStatus("Opening " + app.name);
      tizen.application.launch(app.id, function () {
        setStatus("");
      }, function () {
        setStatus("Could not open " + app.name);
      });
      return;
    }
    setStatus("Preview. On the TV this opens " + app.name + ".");
  }

  function weatherWords(code) {
    if (code === 0) return "Clear";
    if (code === 1) return "Mostly clear";
    if (code === 2) return "Partly cloudy";
    if (code === 3) return "Cloudy";
    if (code === 45 || code === 48) return "Fog";
    if (code >= 51 && code <= 57) return "Drizzle";
    if (code >= 61 && code <= 67) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 80 && code <= 82) return "Showers";
    if (code === 85 || code === 86) return "Snow showers";
    if (code >= 95) return "Thunderstorm";
    return "Weather";
  }

  var places = [
    { name: "UTC", latitude: 64.1466, longitude: -21.9426, timeZone: "UTC" },
    { name: "Cupertino", latitude: 37.323, longitude: -122.0322, timeZone: "America/Los_Angeles" },
    { name: "Edinburgh", latitude: 55.9533, longitude: -3.1883, timeZone: "Europe/London" },
    { name: "Dhaka", latitude: 23.8103, longitude: 90.4125, timeZone: "Asia/Dhaka" }
  ];

  var placeRow = document.getElementById("places");
  var placeTiles = places.map(function (place) {
    var item = document.createElement("div");
    item.className = "place";
    item.innerHTML = '<p class="temp"></p><p class="cond"></p><p class="name">' + place.name + "</p>";
    placeRow.appendChild(item);
    return {
      place: place,
      temp: item.querySelector(".temp"),
      cond: item.querySelector(".cond")
    };
  });

  function fetchCurrent(latitude, longitude, timeZone, done) {
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + latitude +
      "&longitude=" + longitude +
      "&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=" +
      encodeURIComponent(timeZone);
    var xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.onload = function () {
      if (xhr.status < 200 || xhr.status >= 300) return;
      try {
        done(JSON.parse(xhr.responseText).current);
      } catch (err) {}
    };
    xhr.send();
  }

  function loadWeather() {
    var weather = document.getElementById("weather");
    fetchCurrent(40.7128, -74.006, "America/New_York", function (data) {
      weather.textContent = "New York  ·  " + Math.round(data.temperature_2m) + "°  " + weatherWords(data.weather_code);
    });
    placeTiles.forEach(function (tile) {
      var place = tile.place;
      fetchCurrent(place.latitude, place.longitude, place.timeZone, function (data) {
        tile.temp.textContent = Math.round(data.temperature_2m) + "°";
        tile.cond.textContent = weatherWords(data.weather_code);
      });
    });
  }

  var zones = [
    { name: "UTC", timeZone: "UTC" },
    { name: "Cupertino", timeZone: "America/Los_Angeles" },
    { name: "Edinburgh", timeZone: "Europe/London" },
    { name: "Dhaka", timeZone: "Asia/Dhaka" }
  ];

  function zoneParts(timeZone, date) {
    var parts = { hour: "0", minute: "0", second: "0", year: "0", month: "0", day: "0", timeZoneName: "" };
    new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hourCycle: "h23",
      timeZoneName: "short"
    }).formatToParts(date).forEach(function (part) {
      if (part.type !== "literal") parts[part.type] = part.value;
    });
    if (parts.hour === "24") parts.hour = "00";
    return parts;
  }

  function wallTime(parts) {
    return Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  }

  var world = document.getElementById("world");
  var clocks = zones.map(function (zone) {
    var item = document.createElement("div");
    item.className = "zone";
    item.innerHTML = '<p class="time"><span class="hm"></span><span class="ampm"></span></p>' +
      '<p class="tz"></p>' +
      '<p class="city">' + zone.name + '</p>' +
      '<p class="when"></p>' +
      '<p class="off"></p>';
    world.appendChild(item);
    return {
      zone: zone,
      hm: item.querySelector(".hm"),
      ampm: item.querySelector(".ampm"),
      tz: item.querySelector(".tz"),
      when: item.querySelector(".when"),
      off: item.querySelector(".off")
    };
  });

  function paintClocks(now) {
    var home = zoneParts("America/New_York", now);
    var homeKey = home.year + home.month + home.day;
    clocks.forEach(function (clock) {
      var parts = zoneParts(clock.zone.timeZone, now);
      var hour24 = +parts.hour;
      var hours = hour24 % 12 || 12;
      clock.hm.textContent = hours + ":" + parts.minute;
      clock.ampm.textContent = hour24 < 12 ? "AM" : "PM";
      clock.tz.textContent = parts.timeZoneName;
      var key = parts.year + parts.month + parts.day;
      clock.when.textContent = key > homeKey ? "Tomorrow" : key < homeKey ? "Yesterday" : "Today";
      var delta = Math.round((wallTime(parts) - wallTime(home)) / 3600000);
      clock.off.textContent = (delta > 0 ? "+" : "") + delta + "HRS";
    });
  }

  function tick() {
    var now = new Date();
    var hour = now.getHours() % 12 || 12;
    var minute = now.getMinutes();
    document.getElementById("time").textContent = hour + ":" + (minute < 10 ? "0" : "") + minute;
    document.getElementById("date").textContent = now.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric"
    });
    paintClocks(now);
  }

  document.addEventListener("keydown", function (event) {
    var key = event.keyCode || event.which;
    if (key === 37 || key === 38) {
      index = (index + apps.length - 1) % apps.length;
      paint();
      event.preventDefault();
    } else if (key === 39 || key === 40) {
      index = (index + 1) % apps.length;
      paint();
      event.preventDefault();
    } else if (key === 13) {
      launch(index);
      event.preventDefault();
    }
  });

  if (window.tizen && tizen.tvinputdevice && tizen.tvinputdevice.registerKey) {
    ["Exit"].forEach(function (name) {
      try {
        tizen.tvinputdevice.registerKey(name);
      } catch (err) {}
    });
  }

  tick();
  setInterval(tick, 1000);
  loadWeather();
  setInterval(loadWeather, 15 * 60 * 1000);
})();

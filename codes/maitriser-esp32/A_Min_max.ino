float tMin = 100, tMax = -100;   // variables globales
// dans pageMeteo(), après la lecture de t :
  if (t < tMin) tMin = t;
  if (t > tMax) tMax = t;
  html += "<p>Min : " + String(tMin, 1) + " &deg;C";
  html += " · Max : " + String(tMax, 1) + " &deg;C</p>";

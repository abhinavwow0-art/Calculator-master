/*
 Theme selector: default (gradient), light, dark.
 Applies using body[data-theme] and persists in localStorage.
*/
(function() {
  "use strict";

  var THEME_KEY = "app-theme";
  var select = document.getElementById("themeSelect");

  var applyTheme = function(theme) {
    var next = theme || "default";
    document.body.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
  };

  var init = function() {
    var saved = localStorage.getItem(THEME_KEY) || "default";
    applyTheme(saved);

    if (select) {
      select.value = saved;
      select.addEventListener("change", function() {
        applyTheme(select.value);
      });
    }
  };

  document.addEventListener("DOMContentLoaded", init);
}());




/* Puts the newest products and prices in place before the page draws itself.
   window.RB_LIVE comes from api/live. Practice changes only exist in the browser that made them. */
(function () {
  "use strict";
  var live = window.RB_LIVE, on = window.RB_CONFIG.supabaseUrl;
  if (!on) try { live = JSON.parse(localStorage.getItem("rb_practice")); } catch (e) {}
  if (live) try { window.RB_CATALOG.use(live); } catch (e) { window.RB_CATALOG.use(null); }
})();

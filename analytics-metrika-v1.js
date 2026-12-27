/* Аналитика «Белая мгла»: Яндекс Метрика и Google Analytics 4. Загрузка только после явного согласия. */
(function () {
  "use strict";
  if (window.__sovaMetrikaConsentV1) return;
  window.__sovaMetrikaConsentV1 = true;

  var COUNTER_ID = 114074471;
  var GOOGLE_MEASUREMENT_ID = "G-28QY51SL5D";
  var STORAGE_KEY = "sova58-analytics-consent-v4";
  var started = false;
  var bookMode = !!(document.currentScript && document.currentScript.hasAttribute("data-sova-book-readers"));
  var bookAllowed = false;
  var bookObserver = null;

  function startBookAnalytics() {
    bookAllowed = true;
    var reader = document.getElementById("reader");
    if (!reader || started) return;
    function sendReadingOpen() {
      if (!bookAllowed || started || reader.hidden || document.visibilityState !== "visible") return;
      started = true;
      if (bookObserver) bookObserver.disconnect();
      document.removeEventListener("visibilitychange", sendReadingOpen);
      // One consented reading open per loaded book, not one hit per leaf.
      window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
      window.ym.l = +new Date();
      window.ym(COUNTER_ID, "init", { defer: true, webvisor: false, clickmap: false, trackLinks: false });
      window.ym(COUNTER_ID, "hit", "/tayna-severa/?view=reading", { title: "Тайна Севера — чтение" });
      var tag = document.createElement("script");
      tag.async = true;
      tag.src = "https://mc.yandex.ru/metrika/tag.js?id=" + COUNTER_ID;
      document.head.appendChild(tag);
    }
    if (!bookObserver) {
      bookObserver = new MutationObserver(sendReadingOpen);
      bookObserver.observe(reader, { attributes: true, attributeFilter: ["hidden"] });
      document.addEventListener("visibilitychange", sendReadingOpen);
    }
    sendReadingOpen();
  }

  function preference() {
    if(window.__sovaEarlyConsent === "accepted" || window.__sovaEarlyConsent === "declined")return window.__sovaEarlyConsent;
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "accepted" || saved === "declined") return saved;
      // Вебвизор записывает действия на странице, поэтому прежнее согласие
      // на простую аналитику нельзя использовать для записи визитов.
      // Отказы предыдущих версий по-прежнему учитываем.
      if (window.localStorage.getItem("sova58-analytics-consent-v3") === "declined" ||
          window.localStorage.getItem("sova58-analytics-consent-v2") === "declined" ||
          window.localStorage.getItem("sova58-metrika-consent-v1") === "declined") return "declined";
      return null;
    } catch (e) { return null; }
  }
  function savePreference(value) {
    try { window.localStorage.setItem(STORAGE_KEY, value); }
    catch (e) { /* Даже при блокировке хранилища решение действует на текущей странице. */ }
  }
  // Не записываем тексты поисковых строк, сообщений и любых полей ввода.
  // Вебвизор видит структуру поля и действия, но скрывает введённые символы.
  function protectFormFields() {
    function mask(root) {
      if (root.nodeType !== 1) return;
      if (root.matches("input, textarea")) root.classList.add("ym-disable-keys");
      if (root.matches('[contenteditable="true"], [contenteditable=""]')) root.classList.add("ym-hide-content");
      root.querySelectorAll('input, textarea').forEach(function (field) {
        field.classList.add("ym-disable-keys");
      });
      root.querySelectorAll('[contenteditable="true"], [contenteditable=""]').forEach(function (field) {
        field.classList.add("ym-hide-content");
      });
    }
    mask(document.documentElement);
    if (window.MutationObserver) {
      var observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
          mutation.addedNodes.forEach(mask);
        });
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  function startAnalytics() {
    if (bookMode) { startBookAnalytics(); return; }
    if (started) return;
    started = true;
    protectFormFields();
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = +new Date();
      for (var j = 0; j < e.scripts.length; j++) {
        if (e.scripts[j].src === r) return;
      }
      k = e.createElement(t);
      a = e.getElementsByTagName(t)[0];
      k.async = true;
      k.src = r;
      a.parentNode.insertBefore(k, a);
    })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js?id=" + COUNTER_ID, "ym");

    window.ym(COUNTER_ID, "init", {
      accurateTrackBounce: true,
      webvisor: true,
      clickmap: true,
      trackLinks: true,
      ecommerce: false
    });

    // Google Analytics 4 и его cookies включаются только после согласия.
    if (!window.__sovaGoogleAnalyticsLoaded) {
      window.__sovaGoogleAnalyticsLoaded = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", GOOGLE_MEASUREMENT_ID);
      var googleScript = document.createElement("script");
      googleScript.async = true;
      googleScript.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GOOGLE_MEASUREMENT_ID);
      document.head.appendChild(googleScript);
    }
  }
  function buildControls() {
    var dialog=document.getElementById("sova-metrika-consent"),openButton=document.getElementById("sova-metrika-open");
    if(dialog && dialog.dataset.sovaBound==="1")return;
    if(!dialog || !openButton){
    var style = document.createElement("style");
    style.textContent = [
      "#sova-metrika-consent{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000;width:min(510px,calc(100vw - 28px));box-sizing:border-box;padding:16px 18px;border:1px solid #42627d;border-radius:15px;background:#10283d;color:#f2f7fd;box-shadow:0 12px 44px #0009;font:14px/1.5 system-ui,-apple-system,Arial,sans-serif}",
      "#sova-metrika-consent[hidden],#sova-metrika-open[hidden]{display:none!important}",
      "#sova-metrika-consent strong{display:block;margin:0 0 6px;font-size:16px}",
      "#sova-metrika-consent p{margin:0 0 13px;color:#d4e0ed}",
      "#sova-metrika-actions{display:flex;flex-wrap:wrap;gap:9px}",
      "#sova-metrika-actions button{min-height:38px;padding:8px 15px;border-radius:9px;border:1px solid #9fb8c9;background:transparent;color:#fff;font:600 14px system-ui,Arial,sans-serif;cursor:pointer}",
      "#sova-metrika-actions #sova-metrika-accept{background:#245fae;border-color:#245fae;color:#fff}",
      "#sova-metrika-open{position:fixed;left:9px;bottom:9px;z-index:2147482999;background:#10283de0;color:#e9f3ff;border:1px solid #50708a;border-radius:8px;padding:5px 8px;font:11px system-ui,Arial,sans-serif;cursor:pointer;opacity:.75}",
      "#sova-metrika-open:focus-visible,#sova-metrika-actions button:focus-visible{outline:3px solid #ffd775;outline-offset:3px}",
      "@media(max-width:1099px),(hover:none) and (pointer:coarse){#sova-metrika-open{left:9px!important;bottom:calc(106px + env(safe-area-inset-bottom,0px))!important;}#sova-metrika-consent{bottom:calc(110px + env(safe-area-inset-bottom,0px))!important;max-height:calc(100dvh - 145px)!important;overflow-y:auto!important;}}"
      ,"#sova-metrika-consent details{margin:0 0 9px;color:#d4e0ed}\n#sova-metrika-consent:not([hidden]){z-index:2147483647!important}#sova-metrika-consent details summary{cursor:pointer;font-size:13px;text-decoration:underline;text-underline-offset:2px;background:#1f3850!important;color:#f2f7fd!important;min-height:0!important;padding:5px 8px!important}#sova-metrika-consent details summary::before,#sova-metrika-consent details summary::after{content:none!important;display:none!important}\n#sova-metrika-consent details p{margin:6px 0 1px}\n#sova-metrika-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}\n#sova-metrika-actions :is(#sova-metrika-accept,#sova-metrika-decline){box-sizing:border-box;width:100%;margin:0;min-height:44px;padding:7px 4px;border:1px solid #9fb8c9!important;background:#1f3850!important;color:#fff!important;font-size:13px;white-space:normal}\n#sova-metrika-consent :is(summary,button):focus-visible{outline:2px solid #ffd775;outline-offset:2px}\nhtml body:has(#sova-metrika-consent:not([hidden])) :is(#madamUguLauncherV720,#madamUguCloseLauncherV720,#sovaSupportTrigger){display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}\n@media(max-width:820px),(hover:none) and (pointer:coarse){html body #sova-metrika-consent:not([hidden]){padding:10px 12px!important;font:14px/1.34 system-ui,sans-serif!important;bottom:calc(86px + env(safe-area-inset-bottom,0px))!important;max-height:calc(100dvh - 105px)!important;overflow-y:auto!important}#sova-metrika-consent strong{margin-bottom:5px;font-size:16px}#sova-metrika-consent > p{margin-bottom:7px}}"
      ,"@media(max-width:820px),(hover:none) and (pointer:coarse){html:not(.force-desktop-root) body{--mp-bg:#29252a;--mp-raised:#353033;--mp-deep:#211d21;--mp-line:#8d7258;--mp-text:#f2e9df;--mp-muted:#dfcec0;--mp-gold:#f1d2a1;}\nhtml:not(.force-desktop-root) body button#sova-metrika-open, html:not(.force-desktop-root) body section#sova-metrika-consent{background:var(--mp-bg)!important;border-color:var(--mp-line)!important;color:var(--mp-text)!important;background-image:none!important;box-shadow:0 3px 12px #17131668!important;}\nhtml:not(.force-desktop-root) body #sova-metrika-consent :is(p,details){color:var(--mp-muted)!important;border-color:var(--mp-line)!important;}\nhtml:not(.force-desktop-root) body #sova-metrika-consent details summary{background:#3e342f!important;border-color:#a48662!important;color:#fff4e8!important;-webkit-text-fill-color:#fff4e8!important;box-shadow:none!important;}\nhtml:not(.force-desktop-root) body #sova-metrika-consent #sova-metrika-actions :is(#sova-metrika-accept,#sova-metrika-decline){background:#3e342f!important;border-color:#a48662!important;color:#fff4e8!important;-webkit-text-fill-color:#fff4e8!important;box-shadow:none!important;}}"
    ].join("\n");
    document.head.appendChild(style);

    dialog = document.createElement("section");
    dialog.id = "sova-metrika-consent";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-label", "Настройки аналитики");
    dialog.hidden = true;
    dialog.innerHTML =
      "<strong>Настройки аналитики</strong><p>Разрешить аналитику Яндекса и Google? Можно отказаться и пользоваться порталом как обычно.</p><details><summary>Подробнее об аналитике</summary><p>Яндекс Метрика и Google Analytics используют cookie и учитывают посещения. Вебвизор записывает движения мыши, клики, прокрутку и переходы. Введённый текст скрывается. Имена и игровые ники не запрашиваем. Аналитика включается только после нажатия «Разрешить».</p><p id='sova-book-analytics-note' hidden></p></details>" +
      '<div id="sova-metrika-actions">' +
      '<button type="button" id="sova-metrika-accept">Разрешить</button>' +
      '<button type="button" id="sova-metrika-decline">Нет, спасибо</button>' +
      '</div>';

    openButton = document.createElement("button");
    openButton.type = "button";
    openButton.id = "sova-metrika-open";
    openButton.textContent = "⚙ Аналитика";
    openButton.setAttribute("aria-label", "Изменить настройки аналитики");
    document.body.appendChild(dialog);
    document.body.appendChild(openButton);

    }
    if (bookMode) {
      var description = dialog.querySelector("#sova-book-analytics-note");
      // The choice is shared with the portal, but the book records only the opening of its text.
      if (description) {
        description.textContent = "В сказке учитываем только открытие текста, без записи действий.";
        description.hidden = false;
      }
    }
    dialog.dataset.sovaBound="1";
    document.documentElement.removeAttribute("data-sova-consent-known");
    // Place the settings control after the reading area. Do not change first-visit consent.
    if(!document.body.classList.contains('is-home-route')){
      var settingsFooter=document.createElement('div');
      settingsFooter.id='sova-settings-footer-v1';
      settingsFooter.setAttribute('role','region');
      settingsFooter.setAttribute('aria-label','Настройки сайта');
      settingsFooter.style.cssText='display:flex;justify-content:center;clear:both;width:100%;padding:12px 12px 18px;box-sizing:border-box';
      document.body.appendChild(settingsFooter);
      settingsFooter.appendChild(openButton);
      for(var entry of Object.entries({position:'static',inset:'auto',left:'auto',right:'auto',bottom:'auto',top:'auto',transform:'none',opacity:'1',margin:'0',minHeight:'40px',fontSize:'13px'})){
        var name=entry[0].replace(/[A-Z]/g,function(m){return '-'+m.toLowerCase()});
        openButton.style.setProperty(name,entry[1],'important');
      }
    }

    // The desktop home layout intentionally hides the old book footer. Keep the
    // existing privacy-settings button reachable in whichever footer is visible.
    if(document.body.classList.contains('is-home-route')){
      var bookControls=document.querySelector('.sova-book-footer-controls');
      var siteFooter=document.querySelector('footer.site-footer-v256');
      var homeSettingsRegion;
      function placeHomeSettings(){
        var bookFooter=bookControls&&bookControls.closest('footer');
        var target=bookFooter&&getComputedStyle(bookFooter).display!=='none'?bookControls:
          siteFooter&&getComputedStyle(siteFooter).display!=='none'?siteFooter:null;
        if(!target){
          if(!homeSettingsRegion){
            homeSettingsRegion=document.createElement('div');
            homeSettingsRegion.id='sova-home-settings-region';
            homeSettingsRegion.setAttribute('role','region');
            homeSettingsRegion.setAttribute('aria-label','Настройки сайта');
            homeSettingsRegion.style.cssText='display:flex;justify-content:center;padding:12px 12px 18px;box-sizing:border-box';
            document.body.appendChild(homeSettingsRegion);
          }
          target=homeSettingsRegion;
        }
        if(openButton.parentElement!==target)target.appendChild(openButton);
        if(homeSettingsRegion)homeSettingsRegion.hidden=target!==homeSettingsRegion;
        for(var pair of Object.entries({position:'static',inset:'auto',left:'auto',right:'auto',bottom:'auto',top:'auto',transform:'none',opacity:'1',margin:'0',minHeight:'40px',fontSize:'13px',maxWidth:'100%',flex:'0 0 auto'})){
          openButton.style.setProperty(pair[0].replace(/[A-Z]/g,function(m){return '-'+m.toLowerCase()}),pair[1],'important');
        }
      }
      placeHomeSettings();
      window.addEventListener('load',placeHomeSettings,{once:true});
      window.addEventListener('resize',placeHomeSettings,{passive:true});
    }

    function showDialog() {
      dialog.hidden = false;
      openButton.hidden = true;
    }
    function hideDialog() {
      dialog.hidden = true;
      openButton.hidden = false;
    }
    openButton.addEventListener("click", showDialog);
    dialog.querySelector("#sova-metrika-accept").addEventListener("click", function () {
      savePreference("accepted");
      hideDialog();
      startAnalytics();
    });
    dialog.querySelector("#sova-metrika-decline").addEventListener("click", function () {
      var wasStarted = started;
      bookAllowed = false;
      savePreference("declined");
      hideDialog();
      if (wasStarted) window.location.reload();
    });
    window.addEventListener("storage", function (event) {
      if (event.key === STORAGE_KEY && event.newValue === "declined") {
        bookAllowed = false;
        if (started) window.location.reload();
      }
    });
    var saved = preference();
    delete window.__sovaEarlyConsent;
    if (saved === "accepted") {
      hideDialog();
      startAnalytics();
    } else if (saved === "declined") {
      hideDialog();
    } else {
      showDialog();
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildControls, { once: true });
  } else {
    buildControls();
  }
})();

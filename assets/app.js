(function () {
  "use strict";

  var root = document.documentElement;
  var config = window.COURSE_CONFIG || { demoMode: true, formEndpoint: "" };
  var isStatic = root.classList.contains("static");

  /* Mobile menu */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  var menuOpen = false;
  var lastFocusBeforeMenu = null;

  function setMenu(open) {
    if (!toggle || !nav) return;
    menuOpen = open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    document.body.classList.toggle("menu-open", open);

    if (open) {
      lastFocusBeforeMenu = document.activeElement;
      var first = nav.querySelector("a, button");
      if (first) window.setTimeout(function () { first.focus(); }, 80);
    } else if (lastFocusBeforeMenu && typeof lastFocusBeforeMenu.focus === "function") {
      lastFocusBeforeMenu.focus();
    }
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () { setMenu(!menuOpen); });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuOpen) {
        setMenu(false);
        return;
      }
      if (event.key === "Tab" && menuOpen) {
        var items = Array.prototype.slice.call(nav.querySelectorAll("a, button"));
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 960 && menuOpen) setMenu(false);
    });
  }

  /* Reveal sections */
  var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (isStatic || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  /* Tagline, word by word */
  var words = Array.prototype.slice.call(document.querySelectorAll(".tagline .word"));
  if (words.length) {
    if (isStatic || !("IntersectionObserver" in window)) {
      words.forEach(function (word) { word.classList.add("is-lit"); });
    } else {
      var wordObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-lit");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.65, rootMargin: "0px 0px -12% 0px" });
      words.forEach(function (word) { wordObserver.observe(word); });
    }
  }

  /* FAQ: one answer open at a time */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* Mission picker */
  var missionPicker = document.querySelector("[data-mission-picker]");
  if (missionPicker) {
    var tabs = Array.prototype.slice.call(missionPicker.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(missionPicker.querySelectorAll('[role="tabpanel"]'));

    var activateMission = function (tab) {
      tabs.forEach(function (item) {
        var isActive = item === tab;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-selected", String(isActive));
        item.tabIndex = isActive ? 0 : -1;
      });
      panels.forEach(function (panel) {
        var isActive = panel.id === tab.getAttribute("aria-controls");
        panel.classList.toggle("is-active", isActive);
        panel.hidden = !isActive;
      });
    };

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { activateMission(tab); });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (event.key === "Home") next = tabs[0];
        if (event.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          activateMission(next);
          next.focus();
        }
      });
    });
  }

  /* Preview gallery */
  var previewGallery = document.querySelector("[data-preview-gallery]");
  if (previewGallery) {
    var previewTabs = Array.prototype.slice.call(previewGallery.querySelectorAll('[role="tab"]'));
    var previewPanels = Array.prototype.slice.call(previewGallery.querySelectorAll('[role="tabpanel"]'));

    var activatePreview = function (tab) {
      previewTabs.forEach(function (item) {
        var isActive = item === tab;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-selected", String(isActive));
        item.tabIndex = isActive ? 0 : -1;
      });
      previewPanels.forEach(function (panel) {
        var isActive = panel.id === tab.getAttribute("aria-controls");
        panel.classList.toggle("is-active", isActive);
        panel.hidden = !isActive;
      });
    };

    previewTabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { activatePreview(tab); });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = previewTabs[(index + 1) % previewTabs.length];
        if (event.key === "ArrowLeft") next = previewTabs[(index - 1 + previewTabs.length) % previewTabs.length];
        if (event.key === "Home") next = previewTabs[0];
        if (event.key === "End") next = previewTabs[previewTabs.length - 1];
        if (next) {
          event.preventDefault();
          activatePreview(next);
          next.focus();
        }
      });
    });
  }

  /* Enrollment form */
  var form = document.querySelector("[data-enroll-form]");
  if (!form) return;

  var submitButton = form.querySelector("[data-submit]");
  var statusEl = form.querySelector(".form-status");
  var successEl = document.querySelector("[data-success]");
  var summaryEl = document.querySelector("[data-summary]");
  var copyButton = document.querySelector("[data-copy]");
  var againButton = document.querySelector("[data-again]");
  var demoNotice = document.querySelector("[data-demo-notice]");
  var prototypeNotice = document.querySelector("[data-prototype-text]");
  var isDemo = config.demoMode !== false || !config.formEndpoint;
  var isSending = false;

  if (demoNotice && !isDemo) demoNotice.hidden = true;
  if (prototypeNotice) prototypeNotice.hidden = !isDemo;

  /* Prefill experience interest from the home page link */
  var params = new URLSearchParams(window.location.search);
  if (params.get("intent") === "experience") {
    var note = form.querySelector('[name="note"]');
    if (note && !note.value) note.value = "想了解 99 元体验课。";
  }

  function setStatus(message, isError) {
    if (!statusEl) return;
    statusEl.textContent = message || "";
    statusEl.classList.toggle("form-status--error", !!isError);
  }

  function validate() {
    var required = form.querySelectorAll("[required]");
    var firstInvalid = null;
    var valid = true;

    Array.prototype.forEach.call(required, function (input) {
      var field = input.closest(".field");
      var value = (input.type === "checkbox") ? input.checked : String(input.value || "").trim();
      var ok = input.type === "checkbox" ? value === true : value.length > 0;

      if (input.name === "contact" && value) ok = String(value).length >= 5;
      if (input.name === "parentName" && value) ok = String(value).length >= 2;

      if (field) field.classList.toggle("has-error", !ok);
      input.setAttribute("aria-invalid", String(!ok));
      var errorEl = field ? field.querySelector(".field-error") : null;
      if (errorEl) {
        if (!errorEl.id) errorEl.id = input.id + "-error";
        input.setAttribute("aria-describedby", errorEl.id);
      }
      if (!ok) {
        valid = false;
        if (!firstInvalid) firstInvalid = input;
      }
    });

    if (!valid && firstInvalid) {
      setStatus("请先补全必填信息。", true);
      firstInvalid.focus();
    }
    return valid;
  }

  function clearErrorOnInput() {
    function clear(event) {
      var field = event.target.closest(".field");
      if (field) field.classList.remove("has-error");
      if (event.target.setAttribute) event.target.setAttribute("aria-invalid", "false");
      setStatus("");
    }
    form.addEventListener("input", clear);
    form.addEventListener("change", clear);
  }
  clearErrorOnInput();

  function buildSummary() {
    var data = new FormData(form);
    var lines = [
      "【六席 AI 科创创意营 · 预约学情沟通】",
      "家长：" + (data.get("parentName") || ""),
      "孩子年龄：" + (data.get("childAge") || ""),
      "AI 工具经验：" + (data.get("experience") || "未填写"),
      "最想解决：" + (data.get("goal") || ""),
      "方便沟通：" + (data.get("contactTime") || "未填写"),
      "微信/手机：" + (data.get("contact") || ""),
      "备注：" + (data.get("note") || "无"),
      "",
      "我已阅读并同意隐私与课程约定。"
    ];
    return lines.join("\n");
  }

  function showSummary(message, isError) {
    if (!summaryEl || !successEl) return;
    summaryEl.textContent = buildSummary();
    successEl.hidden = false;
    form.hidden = true;
    var title = successEl.querySelector("h3");
    if (title) title.textContent = isError ? "发送没有成功，摘要已经为你准备好" : "报名摘要已生成";
    var hint = successEl.querySelector("[data-success-hint]");
    if (hint) {
      hint.textContent = isError
        ? "请复制下面的摘要，通过你已有的联系方式发给课程顾问。"
        : (isDemo
          ? "当前是原型演示：信息没有上传。请复制下面的摘要，通过你已有的联系方式发给课程顾问。"
          : "请保留这段摘要，课程顾问会在 24 小时内联系你。");
    }
    successEl.scrollIntoView({ behavior: isStatic ? "auto" : "smooth", block: "center" });
    setStatus(message || "", !!isError);
  }

  function resetForm() {
    if (!form || !successEl) return;
    form.reset();
    form.querySelectorAll(".field").forEach(function (field) { field.classList.remove("has-error"); });
    form.querySelectorAll("[aria-invalid]").forEach(function (input) { input.setAttribute("aria-invalid", "false"); });
    form.hidden = false;
    successEl.hidden = true;
    setStatus("");
    var first = form.querySelector("input, select, textarea");
    if (first) first.focus();
  }

  if (againButton) againButton.addEventListener("click", resetForm);

  if (copyButton) {
    copyButton.addEventListener("click", function () {
      if (!summaryEl) return;
      var text = summaryEl.textContent;
      var done = function () {
        copyButton.textContent = "已复制";
        window.setTimeout(function () { copyButton.textContent = "复制摘要"; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
      } else {
        fallbackCopy(text, done);
      }
    });
  }

  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); done(); } catch (error) { setStatus("复制失败，请手动选择摘要文字。", true); }
    document.body.removeChild(area);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (isSending) return;
    if (!validate()) return;

    if (isDemo || !config.formEndpoint) {
      showSummary("", false);
      return;
    }

    isSending = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "正在发送…";
    }
    setStatus("");

    var controller = new AbortController();
    var timeout = window.setTimeout(function () { controller.abort(); }, 12000);

    fetch(config.formEndpoint, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
      signal: controller.signal
    }).then(function (response) {
      window.clearTimeout(timeout);
      if (!response.ok) throw new Error("Request failed");
      showSummary("", false);
    }).catch(function () {
      window.clearTimeout(timeout);
      showSummary("", true);
    }).finally(function () {
      isSending = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "生成报名摘要";
      }
    });
  });
}());

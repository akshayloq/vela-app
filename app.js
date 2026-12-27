/**
 * Vela Auth — Interactive Authentication Controller
 * Zero external dependencies; works over file:// and http:// alike.
 */
(function () {
  "use strict";

  const CFG = window.APP_CONFIG || {};
  const STORAGE_THEME = "vela_theme";
  const STORAGE_EMAIL = "vela_remembered_email";

  const SOCIAL_ICONS = {
    google: `<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"/>
      <path fill="#FBBC05" d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84Z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"/>
    </svg>`,
    apple: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.37 12.63c-.02-2.22 1.82-3.29 1.9-3.34-1.04-1.52-2.65-1.73-3.22-1.75-1.36-.14-2.68.81-3.37.81-.7 0-1.77-.79-2.92-.77-1.5.02-2.89.88-3.66 2.22-1.57 2.72-.4 6.74 1.12 8.95.74 1.08 1.63 2.28 2.8 2.24 1.13-.05 1.56-.72 2.92-.72 1.36 0 1.75.72 2.93.7 1.21-.02 1.98-1.09 2.72-2.17.86-1.25 1.21-2.46 1.23-2.53-.03-.01-2.36-.91-2.38-3.62ZM14.15 6.08c.62-.75 1.04-1.79.92-2.83-.89.04-1.97.59-2.61 1.34-.57.66-1.07 1.72-.94 2.74 1 .08 2.01-.5 2.63-1.25Z"/>
    </svg>`,
    github: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>
    </svg>`
  };

  /* Safe storage helpers */
  function readStore(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStore(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) {}
  }

  /* Apply central brand configuration */
  function hydrateBrand() {
    if (CFG.brandName) {
      document.title = `Sign in — ${CFG.brandName}`;
      document.querySelectorAll("[data-brand-name]").forEach((el) => {
        el.textContent = CFG.brandName;
      });
    }
    if (CFG.brandTagline) {
      document.querySelectorAll("[data-brand-tagline]").forEach((el) => {
        el.textContent = CFG.brandTagline;
      });
    }
    if (CFG.hero) {
      const badgeEl = document.getElementById("heroBadgeText");
      if (badgeEl && CFG.hero.badge) badgeEl.textContent = CFG.hero.badge;
      const darkImg = document.getElementById("heroImgDark");
      const lightImg = document.getElementById("heroImgLight");
      if (darkImg && CFG.hero.darkImage) {
        darkImg.src = CFG.hero.darkImage;
        darkImg.hidden = false;
        darkImg.classList.remove("is-broken");
      }
      if (lightImg && CFG.hero.lightImage) {
        lightImg.src = CFG.hero.lightImage;
        lightImg.hidden = false;
        lightImg.classList.remove("is-broken");
      }
    }
    if (CFG.footer) {
      const copy = document.getElementById("footerCopyright");
      const terms = document.getElementById("footerTerms");
      const privacy = document.getElementById("footerPrivacy");
      if (copy && CFG.footer.copyright) copy.textContent = CFG.footer.copyright;
      if (terms && CFG.footer.termsUrl) terms.href = CFG.footer.termsUrl;
      if (privacy && CFG.footer.privacyUrl) privacy.href = CFG.footer.privacyUrl;
    }
    // Render social auth buttons in each slot
    const providers = (CFG.socialProviders || []).filter((p) => p.enabled !== false);
    document.querySelectorAll("[data-social-slot]").forEach((slot) => {
      slot.innerHTML = providers
        .map(
          (p) => `
          <button type="button" class="social-btn" data-provider="${p.id}" data-label="${p.label}" aria-label="Continue with ${p.label}">
            ${SOCIAL_ICONS[p.id] || ""}
            <span>${p.label}</span>
          </button>`
        )
        .join("");
    });
  }

  /* Graceful fallback if hero image fails to load */
  function setupImageFallback() {
    document.querySelectorAll(".hero-img").forEach((img) => {
      img.addEventListener("error", () => img.classList.add("is-broken"));
      if (img.complete && img.naturalWidth === 0) img.classList.add("is-broken");
    });
  }

  /* Toast notifications */
  const toastRegion = document.getElementById("toastRegion");
  function showToast(message, type = "info", duration = 3400) {
    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.setAttribute("role", "status");
    const dot = document.createElement("span");
    dot.className = "toast-dot";
    const text = document.createElement("span");
    text.textContent = message;
    toast.appendChild(dot);
    toast.appendChild(text);
    toastRegion.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add("is-leaving");
      toast.addEventListener("animationend", () => toast.remove(), { once: true });
    }, duration);
  }

  /* Theme switching */
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    writeStore(STORAGE_THEME, theme);
    if (themeLabel) themeLabel.textContent = theme === "dark" ? "Light" : "Dark";
  }

  function initTheme() {
    const saved = readStore(STORAGE_THEME);
    const initial =
      saved === "light" || saved === "dark"
        ? saved
        : CFG.defaultTheme === "light"
        ? "light"
        : "dark";
    setTheme(initial);

    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
    });
  }

  /* Hero carousel + subtle mouse parallax */
  function initHero() {
    const frame = document.getElementById("heroFrame");
    const media = document.getElementById("heroMedia");
    const slideEl = document.getElementById("heroSlide");
    const metaEl = document.getElementById("heroMeta");
    const titleEl = document.getElementById("heroTitle");
    const subtitleEl = document.getElementById("heroSubtitle");
    const dotsEl = document.getElementById("heroDots");
    const prevBtn = document.getElementById("heroPrev");
    const nextBtn = document.getElementById("heroNext");

    const slides = (CFG.hero && CFG.hero.slides) || [];
    const intervalMs = (CFG.hero && CFG.hero.slideIntervalMs) || 6500;
    let index = 0;
    let timer = null;
    let paused = false;

    if (slides.length > 0 && dotsEl) {
      dotsEl.style.setProperty("--slide-duration", `${intervalMs}ms`);
      dotsEl.innerHTML = slides
        .map(
          (_, i) =>
            `<button type="button" class="hero-dot" role="tab" aria-label="Show highlight ${i + 1}" data-slide="${i}"><span class="hero-dot-fill"></span></button>`
        )
        .join("");

      const dotButtons = Array.from(dotsEl.querySelectorAll(".hero-dot"));

      const updateDots = () => {
        dotButtons.forEach((btn, i) => {
          btn.classList.remove("is-active", "is-complete");
          btn.setAttribute("aria-selected", String(i === index));
          if (i < index) btn.classList.add("is-complete");
          else if (i === index) {
            // Restart progress fill animation cleanly
            void btn.offsetWidth;
            btn.classList.add("is-active");
          }
        });
      };

      const renderSlide = (nextIndex, animate = true) => {
        index = (nextIndex + slides.length) % slides.length;
        const s = slides[index];
        if (animate) {
          slideEl.classList.add("is-changing");
          window.setTimeout(() => {
            metaEl.textContent = s.meta;
            titleEl.textContent = s.title;
            subtitleEl.textContent = s.subtitle;
            slideEl.classList.remove("is-changing");
          }, 180);
        } else {
          metaEl.textContent = s.meta;
          titleEl.textContent = s.title;
          subtitleEl.textContent = s.subtitle;
        }
        updateDots();
      };

      const scheduleNext = () => {
        window.clearTimeout(timer);
        if (paused) return;
        timer = window.setTimeout(() => {
          renderSlide(index + 1);
          scheduleNext();
        }, intervalMs);
      };

      renderSlide(0, false);
      scheduleNext();

      dotsEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-slide]");
        if (!btn) return;
        renderSlide(Number(btn.dataset.slide));
        scheduleNext();
      });

      prevBtn.addEventListener("click", () => {
        renderSlide(index - 1);
        scheduleNext();
      });

      nextBtn.addEventListener("click", () => {
        renderSlide(index + 1);
        scheduleNext();
      });

      frame.addEventListener("mouseenter", () => {
        paused = true;
        frame.classList.add("is-paused");
        window.clearTimeout(timer);
      });

      frame.addEventListener("mouseleave", () => {
        paused = false;
        frame.classList.remove("is-paused");
        scheduleNext();
      });
    }

    // Smooth mouse-responsive parallax on hero artwork (respects reduced motion)
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && media && frame) {
      let targetX = 0;
      let targetY = 0;
      let currX = 0;
      let currY = 0;
      let rafId = null;

      const tick = () => {
        currX += (targetX - currX) * 0.08;
        currY += (targetY - currY) * 0.08;
        media.style.setProperty("--px", `${currX.toFixed(2)}px`);
        media.style.setProperty("--py", `${currY.toFixed(2)}px`);
        if (Math.abs(targetX - currX) > 0.05 || Math.abs(targetY - currY) > 0.05) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      };

      frame.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = frame.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetX = -nx * 14;
        targetY = -ny * 10;
        if (!rafId) rafId = window.requestAnimationFrame(tick);
      });

      frame.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        if (!rafId) rafId = window.requestAnimationFrame(tick);
      });
    }
  }

  /* View management */
  const views = {
    signin: document.getElementById("view-signin"),
    signup: document.getElementById("view-signup"),
    forgot: document.getElementById("view-forgot"),
    success: document.getElementById("view-success")
  };
  const modeTabs = document.getElementById("modeTabs");
  const tabSignIn = document.getElementById("tabSignIn");
  const tabSignUp = document.getElementById("tabSignUp");
  let currentView = "signin";

  function switchView(nextView) {
    if (!views[nextView]) return;
    currentView = nextView;

    Object.entries(views).forEach(([key, el]) => {
      const active = key === nextView;
      el.hidden = !active;
      el.classList.toggle("is-active", active);
    });

    const showTabs = nextView === "signin" || nextView === "signup";
    modeTabs.hidden = !showTabs;
    if (showTabs) {
      modeTabs.dataset.mode = nextView;
      tabSignIn.classList.toggle("is-active", nextView === "signin");
      tabSignIn.setAttribute("aria-selected", String(nextView === "signin"));
      tabSignUp.classList.toggle("is-active", nextView === "signup");
      tabSignUp.setAttribute("aria-selected", String(nextView === "signup"));
    }

    if (nextView === "forgot") {
      document.getElementById("forgotFormState").hidden = false;
      document.getElementById("forgotSentState").hidden = true;
      const signInEmail = document.getElementById("signinEmail").value.trim();
      if (signInEmail) document.getElementById("forgotEmail").value = signInEmail;
    }

    const titleMap = {
      signin: `Sign in — ${CFG.brandName || "Vela Workshop"}`,
      signup: `Create account — ${CFG.brandName || "Vela Workshop"}`,
      forgot: `Reset password — ${CFG.brandName || "Vela Workshop"}`,
      success: `Welcome — ${CFG.brandName || "Vela Workshop"}`
    };
    document.title = titleMap[nextView] || document.title;

    // Gentle focus management
    const firstInput = views[nextView].querySelector("input");
    if (firstInput && nextView !== "signin") {
      window.setTimeout(() => firstInput.focus({ preventScroll: true }), 80);
    }
  }

  /* Validation helpers + real/disposable email blocker */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const DISPOSABLE_DOMAINS = new Set([
    "mailinator.com", "tempmail.com", "temp-mail.org", "10minutemail.com",
    "guerrillamail.com", "guerrillamailblock.com", "sharklasers.com", "yopmail.com",
    "yopmail.fr", "trashmail.com", "fakeinbox.com", "throwawaymail.com",
    "dispostable.com", "maildrop.cc", "getnada.com", "mohmal.com",
    "burnermail.io", "mailnesia.com", "mintemail.com", "mytemp.email",
    "emailondeck.com", "spamgourmet.com", "getairmail.com", "tempail.com",
    "tmpmail.org", "tmpmail.net", "nada.email", "incognitomail.org",
    "crazymailing.com", "fake.com", "example.com", "example.org",
    "example.net", "test.com", "testing.com", "asdf.com", "abc.com", "xyz.com"
  ]);

  function checkRealEmail(email) {
    if (!email || !EMAIL_RE.test(email)) return "Enter a valid email address (e.g. you@gmail.com).";
    const parts = email.toLowerCase().split("@");
    const local = parts[0] || "";
    const domain = parts[1] || "";
    if (/\.(test|invalid|example|local|localhost)$/.test(domain)) {
      return "Please use a real email domain (Gmail, Outlook, company domain, etc.).";
    }
    if (DISPOSABLE_DOMAINS.has(domain)) {
      return "Temporary / fake email addresses are not allowed. Please use your real email.";
    }
    if (/^(test|fake|asdf|qwerty|abc|123|temp|spam)$/.test(local) && domain.length < 10) {
      return "Please enter your real email address to create a studio account.";
    }
    return "";
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    const field = input ? input.closest(".field") : null;
    if (err) err.textContent = message || "";
    if (field) field.classList.toggle("has-error", Boolean(message));
    if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function shakeElement(el) {
    el.classList.remove("is-shaking");
    void el.offsetWidth;
    el.classList.add("is-shaking");
  }

  function setLoading(btn, loading) {
    btn.classList.toggle("is-loading", loading);
    btn.disabled = loading;
  }

  /* Password strength evaluation */
  function evaluateStrength(password) {
    const rules = {
      length: password.length >= 8,
      case: /[a-z]/.test(password) && /[A-Z]/.test(password),
      number: /\d/.test(password),
      symbol: /[^A-Za-z0-9]/.test(password)
    };
    const score = Object.values(rules).filter(Boolean).length;
    const labels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
    return { rules, score, label: labels[score] };
  }

  /* Interactive button specular glow */
  function initButtonGlow() {
    document.querySelectorAll(".btn-primary").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        btn.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        btn.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* Show demo or real cloud signed-in workspace */
  function enterSignedIn({ name, email, provider, isNew, cloudUser, accountRole }) {
    const displayName =
      (name && name.trim()) ||
      email
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

    const initials = displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

    const roleFromMeta = cloudUser && cloudUser.user_metadata && cloudUser.user_metadata.account_role;
    const userSession = {
      name: displayName,
      email,
      provider,
      initials: initials || "VS",
      isNew: Boolean(isNew),
      accountRole: accountRole || roleFromMeta || "freelancer",
      cloudUserId: cloudUser ? cloudUser.id : null
    };

    // Launch full Vela Workshop Client Portal when loaded
    if (window.VelaStudio && typeof window.VelaStudio.open === "function") {
      window.VelaStudio.open(userSession);
      showToast(
        isNew ? `Welcome to Vela Workshop, ${displayName}!` : `Signed in to Vela Workshop`,
        "success"
      );
      return;
    }

    document.getElementById("successHeading").textContent = isNew
      ? "Account created"
      : "You're signed in";
    document.getElementById("successSubtitle").textContent = isNew
      ? `Welcome aboard, ${displayName.split(" ")[0]}. Your workspace is ready.`
      : `Welcome back, ${displayName.split(" ")[0]}.`;
    document.getElementById("successAvatar").textContent = initials || "U";
    document.getElementById("successName").textContent = displayName;
    document.getElementById("successEmail").textContent = email;
    document.getElementById("successProvider").textContent = provider;

    switchView("success");
    showToast(
      isNew ? `Welcome to ${CFG.brandName || "Vela"}, ${displayName}!` : `Signed in via ${provider}`,
      "success"
    );
  }

  /* Live OAuth provider sync (hides unconfigured Supabase providers to prevent 400 errors) */
  let enabledProviders = null;

  async function syncOAuthButtons() {
    if (!window.VelaCloud || !window.VelaCloud.isConfigured()) return;
    const ext = await window.VelaCloud.getEnabledProviders();
    if (!ext) return;
    enabledProviders = ext;

    document.querySelectorAll("[data-social-slot]").forEach((slot) => {
      let visibleCount = 0;
      slot.querySelectorAll("[data-provider]").forEach((btn) => {
        const pid = btn.dataset.provider;
        const on = Boolean(ext[pid]);
        btn.hidden = !on;
        if (on) visibleCount += 1;
      });
      slot.hidden = visibleCount === 0;
      if (visibleCount > 0) {
        slot.style.gridTemplateColumns = `repeat(${visibleCount}, minmax(0, 1fr))`;
      }
      const next = slot.nextElementSibling;
      if (next && next.classList.contains("divider")) {
        next.hidden = visibleCount === 0;
      }
    });
  }

  /* Form handlers & field interactions */
  function initForms() {
    // View switcher clicks
    document.addEventListener("click", (e) => {
      const roleBtn = e.target.closest("[data-signup-role]");
      if (roleBtn) {
        const picked = roleBtn.dataset.signupRole === "client" ? "client" : "freelancer";
        const roleInput = document.getElementById("signupRole");
        if (roleInput) roleInput.value = picked;
        document.querySelectorAll("[data-signup-role]").forEach((b) => b.classList.toggle("is-active", b === roleBtn));
        return;
      }

      const trigger = e.target.closest("[data-switch-view]");
      if (trigger) {
        e.preventDefault();
        switchView(trigger.dataset.switchView);
        return;
      }

      const toastTrigger = e.target.closest("[data-toast-trigger]");
      if (toastTrigger) {
        e.preventDefault();
        showToast(toastTrigger.dataset.toastTrigger, "info");
        return;
      }

      const socialBtn = e.target.closest("[data-provider]");
      if (socialBtn) {
        const provider = socialBtn.dataset.label || socialBtn.dataset.provider;
        const providerId = socialBtn.dataset.provider;
        if (window.VelaCloud && window.VelaCloud.isConfigured()) {
          socialBtn.disabled = true;
          window.VelaCloud.getEnabledProviders().then((ext) => {
            if (!ext || !ext[providerId]) {
              socialBtn.disabled = false;
              showToast(`${provider} sign-in isn't enabled in Supabase yet — use Email & Password below.`, "info", 4200);
              const emailEl = document.getElementById(currentView === "signup" ? "signupEmail" : "signinEmail");
              if (emailEl) emailEl.focus();
              return;
            }
            showToast(`Redirecting to ${provider}…`, "info", 1500);
            window.VelaCloud.signInOAuth(providerId).then(({ error }) => {
              socialBtn.disabled = false;
              if (error) showToast(error.message || "OAuth sign-in failed", "error");
            });
          });
          return;
        }
        const originalHtml = socialBtn.innerHTML;
        socialBtn.disabled = true;
        socialBtn.style.opacity = "0.65";
        showToast(`Connecting to ${provider}… (demo mode)`, "info", 1200);
        window.setTimeout(() => {
          socialBtn.disabled = false;
          socialBtn.style.opacity = "";
          socialBtn.innerHTML = originalHtml;
          enterSignedIn({
            name: "Alex Morgan",
            email: `alex@${provider.toLowerCase()}.demo`,
            provider,
            isNew: currentView === "signup"
          });
        }, 720);
      }
    });

    // Show/hide password toggles
    document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.togglePassword);
        if (!input) return;
        const reveal = input.type === "password";
        input.type = reveal ? "text" : "password";
        btn.setAttribute("aria-pressed", String(reveal));
        btn.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
        input.focus({ preventScroll: true });
      });
    });

    // Caps Lock detection on password inputs
    document.querySelectorAll('input[type="password"]').forEach((input) => {
      const wrap = input.closest(".input-wrap");
      const updateCaps = (e) => {
        if (!wrap || typeof e.getModifierState !== "function") return;
        wrap.classList.toggle("has-caps", e.getModifierState("CapsLock"));
      };
      input.addEventListener("keydown", updateCaps);
      input.addEventListener("keyup", updateCaps);
      input.addEventListener("blur", () => wrap && wrap.classList.remove("has-caps"));
    });

    // Pre-fill remembered email
    const remembered = readStore(STORAGE_EMAIL);
    if (remembered) {
      document.getElementById("signinEmail").value = remembered;
    }

    // Clear errors live on input
    [
      ["signinEmail", "signinEmailError"],
      ["signinPassword", "signinPasswordError"],
      ["signupName", "signupNameError"],
      ["signupEmail", "signupEmailError"],
      ["signupPassword", "signupPasswordError"],
      ["forgotEmail", "forgotEmailError"]
    ].forEach(([inputId, errorId]) => {
      const el = document.getElementById(inputId);
      if (el) {
        el.addEventListener("input", () => setFieldError(inputId, errorId, ""));
      }
    });

    document.getElementById("acceptTerms").addEventListener("change", () => {
      document.getElementById("termsError").textContent = "";
    });

    // Live password strength meter
    const signupPassword = document.getElementById("signupPassword");
    const strengthMeter = document.getElementById("strengthMeter");
    const strengthText = document.getElementById("strengthText");
    signupPassword.addEventListener("input", () => {
      const val = signupPassword.value;
      if (!val) {
        strengthMeter.hidden = true;
        return;
      }
      strengthMeter.hidden = false;
      const { rules, score, label } = evaluateStrength(val);
      strengthMeter.dataset.level = String(score);
      strengthText.textContent = label;
      Object.entries(rules).forEach(([rule, met]) => {
        const chip = strengthMeter.querySelector(`[data-rule="${rule}"]`);
        if (chip) chip.classList.toggle("is-met", met);
      });
    });

    // Sign In Submit
    const signInForm = document.getElementById("signInForm");
    const signInSubmit = document.getElementById("signInSubmit");
    signInForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("signinEmail").value.trim();
      const password = document.getElementById("signinPassword").value;
      const remember = document.getElementById("rememberMe").checked;

      let valid = true;
      if (!email) {
        setFieldError("signinEmail", "signinEmailError", "Please enter your email address.");
        valid = false;
      } else if (!EMAIL_RE.test(email)) {
        setFieldError("signinEmail", "signinEmailError", "Enter a valid email address (e.g. you@domain.com).");
        valid = false;
      }
      if (!password) {
        setFieldError("signinPassword", "signinPasswordError", "Please enter your password.");
        valid = false;
      } else if (password.length < 6) {
        setFieldError("signinPassword", "signinPasswordError", "Password must be at least 6 characters.");
        valid = false;
      }

      if (!valid) {
        shakeElement(signInForm);
        return;
      }

      writeStore(STORAGE_EMAIL, remember ? email : null);
      setLoading(signInSubmit, true);
      if (window.VelaCloud && window.VelaCloud.isConfigured()) {
        window.VelaCloud.signIn(email, password).then(({ data, error }) => {
          setLoading(signInSubmit, false);
          if (error) {
            const raw = String(error.message || "");
            let msg = raw || "Invalid email or password.";
            if (/email not confirmed/i.test(raw)) {
              msg = "Your email isn't verified yet — check your inbox (or turn off 'Confirm email' in Supabase Auth settings).";
            } else if (/rate limit/i.test(raw)) {
              msg = "Supabase email rate limit reached. Wait a bit, or use Sign in with your verified account.";
            } else if (/invalid login credentials/i.test(raw)) {
              msg = "Wrong email or password. Double-check and try again.";
            }
            setFieldError("signinPassword", "signinPasswordError", msg);
            shakeElement(signInForm);
            return;
          }
          const user = data && data.user;
          const name = (user && user.user_metadata && user.user_metadata.full_name) || "";
          enterSignedIn({ name, email, provider: "Cloud", isNew: false, cloudUser: user });
        });
        return;
      }
      window.setTimeout(() => {
        setLoading(signInSubmit, false);
        enterSignedIn({ email, provider: "Email", isNew: false });
      }, 850);
    });

    // Sign Up Submit
    const signUpForm = document.getElementById("signUpForm");
    const signUpSubmit = document.getElementById("signUpSubmit");
    signUpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("signupName").value.trim();
      const email = document.getElementById("signupEmail").value.trim();
      const accountRoleEl = document.getElementById("signupRole");
      const accountRole = accountRoleEl ? accountRoleEl.value : "freelancer";
      const password = signupPassword.value;
      const accepted = document.getElementById("acceptTerms").checked;

      let valid = true;
      if (name.length < 2) {
        setFieldError("signupName", "signupNameError", "Please enter your full name.");
        valid = false;
      }
      const realEmailErr = checkRealEmail(email);
      if (realEmailErr) {
        setFieldError("signupEmail", "signupEmailError", realEmailErr);
        valid = false;
      }
      if (password.length < 8) {
        setFieldError("signupPassword", "signupPasswordError", "Use at least 8 characters for your password.");
        valid = false;
      }
      if (!accepted) {
        document.getElementById("termsError").textContent = "Please accept the Terms and Privacy Policy to continue.";
        valid = false;
      }

      if (!valid) {
        shakeElement(signUpForm);
        return;
      }

      setLoading(signUpSubmit, true);
      if (window.VelaCloud && window.VelaCloud.isConfigured()) {
        window.VelaCloud.signUp(name, email, password, accountRole).then(({ data, error }) => {
          setLoading(signUpSubmit, false);
          if (error) {
            const raw = String(error.message || "");
            let msg = raw || "Could not create account.";
            if (/rate limit/i.test(raw)) {
              msg = "Email rate limit reached (Supabase free tier allows only a few emails/hour). If you already signed up, check your inbox or wait before retrying — or disable 'Confirm email' / connect custom SMTP in Supabase.";
            } else if (/already registered|already exists/i.test(raw)) {
              msg = "An account with this email already exists. Switch to Sign in instead.";
            }
            setFieldError("signupEmail", "signupEmailError", msg);
            shakeElement(signUpForm);
            return;
          }
          if (data && !data.session) {
            showToast("Account created! Check your inbox to verify your email, then sign in.", "success", 5200);
            switchView("signin");
            return;
          }
          enterSignedIn({ name, email, provider: "Cloud", isNew: true, accountRole, cloudUser: data && data.user });
        });
        return;
      }
      window.setTimeout(() => {
        setLoading(signUpSubmit, false);
        enterSignedIn({ name, email, provider: "Email", isNew: true, accountRole });
      }, 950);
    });

    // Forgot Password Submit + Resend Countdown
    const forgotForm = document.getElementById("forgotForm");
    const forgotSubmit = document.getElementById("forgotSubmit");
    const resendBtn = document.getElementById("resendBtn");
    let countdownTimer = null;

    function startResendCooldown() {
      let left = 30;
      resendBtn.disabled = true;
      resendBtn.textContent = `Resend link in ${left}s`;
      window.clearInterval(countdownTimer);
      countdownTimer = window.setInterval(() => {
        left -= 1;
        if (left <= 0) {
          window.clearInterval(countdownTimer);
          resendBtn.disabled = false;
          resendBtn.textContent = "Resend reset link";
        } else {
          resendBtn.textContent = `Resend link in ${left}s`;
        }
      }, 1000);
    }

    forgotForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("forgotEmail").value.trim();
      if (!email || !EMAIL_RE.test(email)) {
        setFieldError("forgotEmail", "forgotEmailError", "Please enter the email associated with your account.");
        shakeElement(forgotForm);
        return;
      }
      setLoading(forgotSubmit, true);
      if (window.VelaCloud && window.VelaCloud.isConfigured()) {
        window.VelaCloud.resetPassword(email).then(({ error }) => {
          setLoading(forgotSubmit, false);
          if (error) {
            const raw = String(error.message || "");
            const msg = /rate limit/i.test(raw)
              ? "Too many emails sent recently (Supabase free limit). Please wait a few minutes and try again."
              : raw || "Could not send reset email.";
            setFieldError("forgotEmail", "forgotEmailError", msg);
            return;
          }
          document.getElementById("forgotSentEmail").textContent = email;
          document.getElementById("forgotFormState").hidden = true;
          document.getElementById("forgotSentState").hidden = false;
          startResendCooldown();
          showToast("Password reset link sent to your email!", "success");
        });
        return;
      }
      window.setTimeout(() => {
        setLoading(forgotSubmit, false);
        document.getElementById("forgotSentEmail").textContent = email;
        document.getElementById("forgotFormState").hidden = true;
        document.getElementById("forgotSentState").hidden = false;
        startResendCooldown();
        showToast("Reset link sent (demo preview)", "success");
      }, 750);
    });

    resendBtn.addEventListener("click", () => {
      showToast("Another reset link was sent", "success");
      startResendCooldown();
    });

    // Sign out
    document.getElementById("signOutBtn").addEventListener("click", () => {
      document.getElementById("signinPassword").value = "";
      switchView("signin");
      showToast("Signed out cleanly", "info");
    });

    // Escape returns from forgot password view
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && currentView === "forgot") {
        switchView("signin");
      }
    });
  }

  /* Expose tiny shared helpers for Vela Studio */
  window.VelaUI = {
    showToast,
    setTheme,
    getTheme: () => document.documentElement.getAttribute("data-theme") || "dark"
  };

  /* Boot */
  hydrateBrand();
  setupImageFallback();
  initTheme();
  initHero();
  initButtonGlow();
  initForms();
  syncOAuthButtons();

  // Auto-restore saved studio session on refresh
  if (window.VelaStudio && typeof window.VelaStudio.restoreSession === "function") {
    window.VelaStudio.restoreSession();
  }
})();

const SUPABASE_URL = "https://khsfirfjvdsrnbwdxuwz.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtoc2ZpcmZqdmRzcm5id2R4dXd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUxNTY3MzYsImV4cCI6MjExMDczMjczNn0.U6C2duEwXgIPT367-_LuBCnoljmZqa6RUzhy9gUK0TE";

let supabaseClient = null;
if (window.supabase) {
  try {
    supabaseClient = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY,
    );
  } catch (err) {
    console.warn("Failed to initialize Supabase client:", err);
  }
}

function escapeHtml(unsafe) {
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Dark Mode Toggle (Persisted via localStorage)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");

  function applyTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);
    if (themeIcon) {
      themeIcon.classList.toggle("fa-sun", isDark);
      themeIcon.classList.toggle("fa-moon", !isDark);
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode",
      );
      themeToggle.setAttribute(
        "title",
        isDark ? "Switch to light mode" : "Switch to dark mode",
      );
    }
  }

  const savedTheme = localStorage.getItem("portfolio_theme");
  const systemDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme ? savedTheme === "dark" : systemDark);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextIsDark = !document.body.classList.contains("dark-mode");
      applyTheme(nextIsDark);
      localStorage.setItem("portfolio_theme", nextIsDark ? "dark" : "light");
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header, Mobile Menu & Active Section Indicator
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById("site-header");
  const menuBtn = document.querySelector(".menu-btn");
  const navList = document.querySelector(".nav-list");

  const updateHeaderScroll = () => {
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
    }
  };
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  if (menuBtn && navList) {
    const closeMenu = () => {
      navList.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      const icon = menuBtn.querySelector("i");
      if (icon) {
        icon.classList.add("fa-bars");
        icon.classList.remove("fa-xmark");
      }
    };

    menuBtn.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      const icon = menuBtn.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-bars", !isOpen);
        icon.classList.toggle("fa-xmark", isOpen);
      }
    });

    navList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  const navAnchors = Array.from(document.querySelectorAll(".nav-link"));
  const trackedSections = navAnchors
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeHref = `#${entry.target.id}`;
          navAnchors.forEach((a) => {
            a.classList.toggle(
              "is-active",
              a.getAttribute("href") === activeHref,
            );
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );

    trackedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Hero Masked Letter Reveal & Subtle Desktop Parallax
     ------------------------------------------------------------------------ */
  const heroStage = document.getElementById("hero-stage");

  if (heroStage && !prefersReducedMotion) {
    heroStage.querySelectorAll("[data-split]").forEach((wordEl) => {
      const text = wordEl.textContent.trim();
      const direction = wordEl.getAttribute("data-split");
      const fromOffset = direction === "above" ? "-108%" : "108%";
      const reverse = direction === "above";
      const baseDelay = direction === "above" ? 180 : 40;

      wordEl.textContent = "";
      [...text].forEach((char, index) => {
        const order = reverse ? text.length - 1 - index : index;
        const mask = document.createElement("span");
        mask.className = "letter-mask";

        const inner = document.createElement("span");
        inner.className = "letter-char";
        inner.textContent = char;
        inner.style.setProperty("--letter-from", fromOffset);
        inner.style.setProperty("--letter-delay", `${baseDelay + order * 45}ms`);

        mask.appendChild(inner);
        wordEl.appendChild(mask);
      });
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        heroStage.classList.add("hero-ready");
      });
    });

    const canParallax = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 1024px)",
    );
    const layers = {
      first: heroStage.querySelector('[data-parallax="first"]'),
      last: heroStage.querySelector('[data-parallax="last"]'),
      portrait: heroStage.querySelector('[data-parallax="portrait"]'),
    };

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const renderParallax = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;

      if (layers.first) {
        layers.first.style.transform = `translate3d(${(-currentX * 8).toFixed(2)}px, ${(-currentY * 4).toFixed(2)}px, 0)`;
      }
      if (layers.last) {
        layers.last.style.transform = `translate3d(${(-currentX * 10).toFixed(2)}px, ${(-currentY * 4).toFixed(2)}px, 0)`;
      }
      if (layers.portrait) {
        layers.portrait.style.transform = `translate3d(${(currentX * 11).toFixed(2)}px, 0, 0)`;
      }

      if (
        Math.abs(targetX - currentX) > 0.002 ||
        Math.abs(targetY - currentY) > 0.002
      ) {
        rafId = requestAnimationFrame(renderParallax);
      } else {
        rafId = null;
      }
    };

    const heroSection = document.getElementById("hero");
    if (heroSection) {
      heroSection.addEventListener(
        "pointermove",
        (e) => {
          if (!canParallax.matches) return;
          targetX = (e.clientX / window.innerWidth) * 2 - 1;
          targetY = (e.clientY / window.innerHeight) * 2 - 1;
          if (!rafId) rafId = requestAnimationFrame(renderParallax);
        },
        { passive: true },
      );

      heroSection.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        if (!rafId) rafId = requestAnimationFrame(renderParallax);
      });
    }
  } else if (heroStage) {
    heroStage.classList.add("hero-ready");
  }

  /* ------------------------------------------------------------------------
     4. Section Scroll Reveal
     ------------------------------------------------------------------------ */
  const revealSections = document.querySelectorAll(".reveal-section");
  if (
    "IntersectionObserver" in window &&
    !prefersReducedMotion &&
    revealSections.length > 0
  ) {
    document.documentElement.classList.add("js-enabled");
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    revealSections.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Contact Form & Supabase Guestbook
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const alertBox = document.getElementById("contact-alert");
  const submitBtn = document.getElementById("submit-btn");

  function showAlert(text, type = "success") {
    if (!alertBox) return;
    alertBox.hidden = false;
    alertBox.className = `contact-alert ${type}`;
    alertBox.textContent = text;
  }

  async function loadMessages() {
    const container = document.getElementById("message-list");
    if (!container || !supabaseClient) return;

    try {
      const { data, error } = await supabaseClient
        .from("messages")
        .select("name, message, created_at")
        .order("created_at", { ascending: false })
        .limit(5);

      if (error) throw error;

      if (!data || data.length === 0) {
        container.innerHTML = "<p class='empty-text'>No messages yet.</p>";
        return;
      }

      container.innerHTML = data
        .map(
          (msg) => `
          <div class="message-card">
            <div class="message-header">
              <strong>${escapeHtml(msg.name)}</strong>
              <p>${escapeHtml(msg.message)}</p>
            </div>
          </div>
        `,
        )
        .join("");
    } catch (error) {
      console.error("Error loading messages:", error);
      container.innerHTML =
        "<p class='empty-text'>Failed to load messages.</p>";
    }
  }

  loadMessages();

  if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const message = document.getElementById("message").value.trim();

      if (!name || !email || !phone || !message) {
        showAlert("Please fill in all fields.", "error");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      try {
        if (!supabaseClient) throw new Error("Supabase client unavailable");

        const { error } = await supabaseClient.from("messages").insert([
          {
            name,
            email,
            phone,
            message,
          },
        ]);

        if (error) throw error;

        showAlert("Message sent successfully!", "success");
        contactForm.reset();
        await loadMessages();
      } catch (error) {
        console.error("Error sending message:", error);
        showAlert("Failed to send message. Please try again.", "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Message";
        }
      }
    });
  }
});

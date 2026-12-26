(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data || typeof data !== "object") return;

  /* --------------------------------------------------------------------------
     Logical Helpers & Sanitization
     -------------------------------------------------------------------------- */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(raw) {
    if (!raw || typeof raw !== "string") return "";
    try {
      const parsed = new URL(raw, window.location.origin);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch (_) {
      return "";
    }
    return "";
  }

  /* --------------------------------------------------------------------------
     Render Highlights Bar
     -------------------------------------------------------------------------- */
  function renderMetrics() {
    const bar = document.getElementById("metricsBar");
    if (!bar || !Array.isArray(data.metrics)) return;

    bar.innerHTML = data.metrics
      .map(
        (m) => `
        <div class="metric-tile">
          <div class="metric-value">${escapeHtml(m.value)}</div>
          <div class="metric-label">${escapeHtml(m.label)}</div>
        </div>`
      )
      .join("");
  }

  /* --------------------------------------------------------------------------
     Render Formal Education
     -------------------------------------------------------------------------- */
  function renderEducation() {
    const container = document.getElementById("educationContainer");
    if (!container || !Array.isArray(data.education)) return;

    container.innerHTML = data.education
      .map((edu) => {
        const pillClass = edu.statusTone === "live" ? "live" : "done";
        const cardClass = edu.statusTone === "live" ? "card card-featured edu-card" : "card edu-card";
        const addressHtml = edu.address
          ? `<div class="edu-address">${escapeHtml(edu.address)}</div>`
          : "";
        return `
        <article class="${cardClass}">
          <div class="work-top">
            <div>
              <div class="edu-affiliation">${escapeHtml(edu.affiliation)}</div>
              <h3 style="margin-top:6px;font-size:1.35rem;">${escapeHtml(edu.degree)}</h3>
              <div class="work-tagline" style="color:var(--text);margin-top:4px;">${escapeHtml(edu.institution)}</div>
              ${addressHtml}
            </div>
            <span class="status-pill ${pillClass}">● ${escapeHtml(edu.status)}</span>
          </div>
          <p class="work-summary" style="margin:6px 0 0;">${escapeHtml(edu.summary)}</p>
        </article>`;
      })
      .join("");
  }

  /* --------------------------------------------------------------------------
     Render Publications & Conference Papers
     -------------------------------------------------------------------------- */
  function renderPapers() {
    const container = document.getElementById("papersContainer");
    if (!container || !Array.isArray(data.papers)) return;

    container.innerHTML = data.papers
      .map((paper) => {
        const badgeTone = paper.statusTone === "review" ? " review" : "";
        const typeHtml = paper.type
          ? `<span class="paper-badge${badgeTone}">${escapeHtml(paper.type)}</span>`
          : "";
        const authorsHtml = paper.authors
          ? `<div class="paper-authors"><strong>Authors:</strong> ${escapeHtml(paper.authors)}</div>`
          : "";
        const pubHtml = paper.publication
          ? `<div class="paper-citation">${escapeHtml(paper.publication)}</div>`
          : "";
        const metaHtml = paper.citationMeta
          ? `<div class="paper-meta-line">${escapeHtml(paper.citationMeta)}</div>`
          : "";
        const tagsHtml =
          Array.isArray(paper.tags) && paper.tags.length
            ? `<div class="tag-list" style="margin-top:12px;margin-bottom:0;">${paper.tags
                .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
                .join("")}</div>`
            : "";

        const itemClass =
          paper.statusTone === "review"
            ? "paper-review"
            : paper.publication
              ? "paper-published"
              : "";

        return `
        <article class="paper-item ${itemClass}">
          <div class="paper-year">${escapeHtml(paper.year)}</div>
          <div>
            ${typeHtml}
            <h3 class="paper-title">${escapeHtml(paper.title)}</h3>
            ${authorsHtml}
            ${pubHtml}
            ${metaHtml}
            <p class="paper-venue">${escapeHtml(paper.venue)}</p>
            ${tagsHtml}
          </div>
        </article>`;
      })
      .join("");
  }

  /* --------------------------------------------------------------------------
     Render Research Projects & Documentation
     -------------------------------------------------------------------------- */
  function renderProjectCard(project) {
    const statusClass = project.statusTone === "prototype" ? "prototype" : "live";
    const cardClass = project.featured ? "card card-featured" : "card";
    const tagsHtml = (project.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");

    const quickLinksHtml = (project.quickLinks || [])
      .map((link) => {
        const href = safeUrl(link.url);
        if (!href) return "";
        return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">${escapeHtml(link.label)} ↗</a>`;
      })
      .join("");

    const modulesPreview =
      project.featured && project.docs && Array.isArray(project.docs.modules)
        ? `
        <div class="doc-preview">
          <div class="doc-preview-grid">
            ${project.docs.modules
              .map(
                (mod) => `
              <div class="doc-module">
                <h4>${escapeHtml(mod.name)}</h4>
                <p>${escapeHtml(mod.detail)}</p>
              </div>`
              )
              .join("")}
          </div>
        </div>`
        : "";

    return `
      <article class="${cardClass}" id="project-${escapeHtml(project.id)}">
        <div class="work-top">
          <div>
            <div class="work-code">${escapeHtml(project.code)}</div>
            <h3 class="work-title">${escapeHtml(project.title)}</h3>
            <div class="work-tagline">${escapeHtml(project.tagline)}</div>
          </div>
          <span class="status-pill ${statusClass}">● ${escapeHtml(project.status)}</span>
        </div>
        <p class="work-summary">${escapeHtml(project.summary)}</p>
        ${modulesPreview}
        <div class="tag-list">${tagsHtml}</div>
        <div class="work-actions">
          <button type="button" class="btn btn-primary" data-open-doc="${escapeHtml(project.id)}">Read Project Documentation</button>
          ${quickLinksHtml}
        </div>
      </article>
    `;
  }

  function renderProjects() {
    const container = document.getElementById("projectsContainer");
    if (!container || !Array.isArray(data.projects)) return;

    const featured = data.projects.filter((p) => p.featured);
    const others = data.projects.filter((p) => !p.featured);

    container.innerHTML = `
      ${featured.map(renderProjectCard).join("")}
      <div class="works-grid">
        ${others.map(renderProjectCard).join("")}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     Documentation Modal Controller
     -------------------------------------------------------------------------- */
  const docModal = document.getElementById("docModal");
  const docModalCode = document.getElementById("docModalCode");
  const docModalTitle = document.getElementById("docModalTitle");
  const docModalBody = document.getElementById("docModalBody");
  const docModalClose = document.getElementById("docModalClose");
  let lastTrigger = null;

  function openDocumentation(projectId) {
    const project = (data.projects || []).find((p) => p.id === projectId);
    if (!project || !project.docs || !docModal) return;

    lastTrigger = document.activeElement;
    docModalCode.textContent = project.code;
    docModalTitle.textContent = `${project.title} — Research Tool Documentation`;

    const modulesHtml = (project.docs.modules || [])
      .map(
        (m) => `
        <div class="doc-module">
          <h4>${escapeHtml(m.name)}</h4>
          <p>${escapeHtml(m.detail)}</p>
        </div>`
      )
      .join("");

    const checklistHtml = (project.docs.checklist || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    const liveHref = safeUrl(project.liveUrl);

    docModalBody.innerHTML = `
      <div class="doc-block">
        <h4>Research Purpose</h4>
        <p>${escapeHtml(project.docs.overview)}</p>
      </div>
      <div class="doc-block">
        <h4>Privacy &amp; Workflow Design</h4>
        <p>${escapeHtml(project.docs.architecture)}</p>
      </div>
      <div class="doc-block">
        <h4>Core Modules</h4>
        <div class="doc-preview-grid">${modulesHtml}</div>
      </div>
      <div class="doc-block">
        <h4>Key Research Benefits</h4>
        <ul style="margin:0;padding-left:18px;display:grid;gap:6px;">${checklistHtml}</ul>
      </div>
      ${
        liveHref
          ? `<div style="padding-top:6px;">
              <a href="${escapeHtml(liveHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Open Live Tool ↗</a>
            </div>`
          : ""
      }
    `;

    docModal.classList.add("open");
    document.body.style.overflow = "hidden";
    docModalClose.focus();
  }

  function closeDocumentation() {
    if (!docModal || !docModal.classList.contains("open")) return;
    docModal.classList.remove("open");
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  function initDocModal() {
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-doc]");
      if (trigger) {
        openDocumentation(trigger.getAttribute("data-open-doc"));
      }
    });

    if (docModalClose) docModalClose.addEventListener("click", closeDocumentation);
    if (docModal) {
      docModal.addEventListener("click", (e) => {
        if (e.target === docModal) closeDocumentation();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDocumentation();
    });
  }

  /* --------------------------------------------------------------------------
     Render Skills (Psychology Core + Technical Add-On)
     -------------------------------------------------------------------------- */
  function renderSkills() {
    const container = document.getElementById("skillsContainer");
    if (!container || !Array.isArray(data.skills)) return;

    container.innerHTML = data.skills
      .map(
        (group) => `
        <article class="${group.isAddon ? "card card-addon" : "card"}">
          <div class="skill-card-head">
            <span class="skill-code">${escapeHtml(group.code)} · ${group.isAddon ? "SUPPORTING ADD-ON" : "PSYCHOLOGY CORE"}</span>
          </div>
          <h3>${escapeHtml(group.domain)}</h3>
          <p class="work-summary" style="margin:10px 0 0;font-size:0.9rem;">${escapeHtml(group.summary)}</p>
          <ul class="skill-list">
            ${(group.items || [])
              .map(
                (item) => `
              <li>
                <span>${escapeHtml(item.name)}</span>
                <span class="skill-badge">${escapeHtml(item.level)}</span>
              </li>`
              )
              .join("")}
          </ul>
        </article>`
      )
      .join("");
  }

  /* --------------------------------------------------------------------------
     Render Certifications with Dynamic Issuer Filters
     -------------------------------------------------------------------------- */
  let activeIssuer = "All";

  function renderCertifications() {
    const filterContainer = document.getElementById("certFilters");
    const certsContainer = document.getElementById("certsContainer");
    if (!filterContainer || !certsContainer || !Array.isArray(data.certificates)) return;

    const counts = data.certificates.reduce((acc, cert) => {
      acc[cert.issuer] = (acc[cert.issuer] || 0) + 1;
      return acc;
    }, {});

    const issuers = ["All", ...Object.keys(counts)];

    filterContainer.innerHTML = issuers
      .map((issuer) => {
        const count = issuer === "All" ? data.certificates.length : counts[issuer];
        const isActive = issuer === activeIssuer;
        return `<button type="button" class="filter-btn ${isActive ? "active" : ""}" data-issuer="${escapeHtml(issuer)}" aria-pressed="${String(isActive)}">${escapeHtml(issuer)} (${count})</button>`;
      })
      .join("");

    const filtered =
      activeIssuer === "All"
        ? data.certificates
        : data.certificates.filter((c) => c.issuer === activeIssuer);

    certsContainer.innerHTML = filtered
      .map(
        (cert) => `
        <article class="cert-card">
          <div class="cert-meta">
            <span>${escapeHtml(cert.issuer)} · ${escapeHtml(cert.category || "Credential")}</span>
            <span>${escapeHtml(cert.year)}</span>
          </div>
          <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
          <div class="cert-id">${escapeHtml(cert.credentialId)}</div>
        </article>`
      )
      .join("");
  }

  function initCertFilters() {
    const filterContainer = document.getElementById("certFilters");
    if (!filterContainer) return;
    filterContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-issuer]");
      if (!btn) return;
      activeIssuer = btn.getAttribute("data-issuer") || "All";
      renderCertifications();
    });
  }

  /* --------------------------------------------------------------------------
     Render Future Extensible Slots & Buy Me a Coffee
     -------------------------------------------------------------------------- */
  function renderFutureSlots() {
    const container = document.getElementById("futureContainer");
    if (!container || !Array.isArray(data.futureSlots)) return;

    container.innerHTML = data.futureSlots
      .map(
        (slot) => `
        <article class="future-slot">
          <span class="work-code">${escapeHtml(slot.tag)}</span>
          <h3>${escapeHtml(slot.title)}</h3>
          <p>${escapeHtml(slot.description)}</p>
        </article>`
      )
      .join("");
  }

  function initSupport() {
    const support = data.support || {};
    const headline = document.getElementById("coffeeHeadline");
    const desc = document.getElementById("coffeeDesc");
    const cta = document.getElementById("coffeeCta");
    const heroCoffeeBtn = document.getElementById("heroCoffeeBtn");
    const navCoffeeLink = document.getElementById("navCoffeeLink");
    const footerLink = document.getElementById("footerCoffeeLink");
    const statusNote = document.getElementById("coffeeStatusNote");
    const tiersContainer = document.getElementById("coffeeTiers");

    if (headline && support.headline) headline.textContent = support.headline;
    if (desc && support.description) desc.textContent = support.description;

    if (tiersContainer && Array.isArray(support.tiers)) {
      tiersContainer.innerHTML = support.tiers
        .map(
          (tier) => `
          <div class="coffee-tier">
            <strong>☕ ${escapeHtml(tier.label)}</strong>
            <span style="color:var(--text-soft);">${escapeHtml(tier.note)}</span>
          </div>`
        )
        .join("");
    }

    const cleanHandle = typeof support.handle === "string" ? support.handle.trim().replace(/^@/, "") : "";
    const resolvedUrl = safeUrl(support.url) || (cleanHandle ? `https://buymeacoffee.com/${encodeURIComponent(cleanHandle)}` : "");

    if (resolvedUrl) {
      [cta, heroCoffeeBtn, navCoffeeLink, footerLink].forEach((el) => {
        if (!el) return;
        el.href = resolvedUrl;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      });
      if (statusNote) {
        statusNote.textContent = "Every contribution directly supports free psychometric scoring & student study tools.";
      }
    }

    // Logical fallback: if external BMC embed script was blocked/offline, reveal native aligned button
    const bmcSlot = document.getElementById("bmcSlot");
    if (bmcSlot && cta) {
      const hasOfficialBtn = Boolean(bmcSlot.querySelector(".bmc-btn"));
      cta.hidden = hasOfficialBtn;
    }
  }

  /* --------------------------------------------------------------------------
     Lightweight GPU-Accelerated Motion Parallax & Scroll Progress
     -------------------------------------------------------------------------- */
  function initMotion() {
    const progressBar = document.getElementById("scrollProgress");
    const parallaxNodes = Array.from(document.querySelectorAll("[data-parallax]"));
    let ticking = false;

    function updateFrame() {
      ticking = false;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      if (progressBar) {
        const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (prefersReducedMotion) return;

      const amplitude = isCoarsePointer ? 0.45 : 1;
      for (const el of parallaxNodes) {
        const speed = parseFloat(el.getAttribute("data-parallax") || "0");
        const offset = Math.max(-90, Math.min(90, scrollY * speed * amplitude));
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateFrame);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateFrame();

    const tiltCard = document.getElementById("portraitTilt");
    if (tiltCard && !prefersReducedMotion && !isCoarsePointer) {
      tiltCard.addEventListener("pointermove", (e) => {
        const rect = tiltCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        tiltCard.style.transform = `rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });
      tiltCard.addEventListener("pointerleave", () => {
        tiltCard.style.transform = "";
      });
    }
  }

  /* --------------------------------------------------------------------------
     Mobile Navigation & Active Scroll Spy
     -------------------------------------------------------------------------- */
  function initNavigation() {
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    }

    toggle.addEventListener("click", () => {
      setOpen(!menu.classList.contains("open"));
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });

    const navAnchors = Array.from(menu.querySelectorAll('a[href^="#"]'));
    const sections = navAnchors.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const target = `#${entry.target.id}`;
              navAnchors.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === target));
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => spy.observe(sec));
    }
  }

  /* --------------------------------------------------------------------------
     Scroll Reveal with Graceful Fallback
     -------------------------------------------------------------------------- */
  function initReveal() {
    const revealEls = document.querySelectorAll("[data-reveal]");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("in-view"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* --------------------------------------------------------------------------
     Boot Psychology-First Portfolio
     -------------------------------------------------------------------------- */
  renderMetrics();
  renderEducation();
  renderPapers();
  renderProjects();
  renderCertifications();
  renderSkills();
  renderFutureSlots();
  initSupport();
  initDocModal();
  initCertFilters();
  initNavigation();
  initMotion();
  initReveal();
})();

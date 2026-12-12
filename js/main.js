const menuButton = document.querySelector(".nav-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuButton && navigation) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    navigation.classList.remove("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    menuButton.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 680) {
      closeMenu();
    }
  });
}

const progressBar = document.querySelector(".scroll-progress__bar");

if (progressBar) {
  let progressUpdateQueued = false;

  const updateScrollProgress = () => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
    progressBar.style.setProperty("--scroll-progress", `${progress}%`);
    progressUpdateQueued = false;
  };

  const queueScrollProgressUpdate = () => {
    if (!progressUpdateQueued) {
      progressUpdateQueued = true;
      window.requestAnimationFrame(updateScrollProgress);
    }
  };

  window.addEventListener("scroll", queueScrollProgressUpdate, { passive: true });
  window.addEventListener("resize", queueScrollProgressUpdate, { passive: true });
  updateScrollProgress();
}

const projectFilters = [...document.querySelectorAll(".project-filter")];
const projectCards = [...document.querySelectorAll(".project-card[data-category]")];

if (projectFilters.length && projectCards.length) {
  projectFilters.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
      const selectedCategory = filterButton.dataset.filter;

      projectFilters.forEach((button) => {
        const isSelected = button === filterButton;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
      });

      projectCards.forEach((card) => {
        card.hidden = selectedCategory !== "all" && card.dataset.category !== selectedCategory;
      });
    });
  });
}

const projectModal = document.querySelector("#project-modal");
const modalCloseButton = projectModal?.querySelector(".modal__close");
const modalTitle = projectModal?.querySelector("#project-modal-title");
const modalCategory = projectModal?.querySelector("#project-modal-category");
const modalDescription = projectModal?.querySelector("#project-modal-description");
const modalSkills = projectModal?.querySelector("#project-modal-skills");
const modalAction = projectModal?.querySelector("#project-modal-action");

if (projectModal && modalCloseButton && modalTitle && modalCategory && modalDescription && modalSkills && modalAction) {
  let lastModalTrigger = null;

  const closeProjectModal = () => {
    if (projectModal.hidden) {
      return;
    }

    projectModal.classList.remove("is-open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lastModalTrigger?.focus();
    window.setTimeout(() => {
      if (!projectModal.classList.contains("is-open")) {
        projectModal.hidden = true;
      }
    }, 190);
  };

  const openProjectModal = (trigger) => {
    const card = trigger.closest(".project-card");
    const title = card?.querySelector("h2");
    const category = card?.querySelector(".project-category");
    const description = card?.querySelector(".project-card__description");
    const action = card?.querySelector(".project-card__actions a[href]");

    if (!card || !title || !category || !description || !action) {
      return;
    }

    lastModalTrigger = trigger;
    modalTitle.textContent = title.textContent;
    modalCategory.textContent = category.textContent;
    modalDescription.textContent = description.textContent;
    modalSkills.replaceChildren(...[...card.querySelectorAll(".tag-list li")].map((tag) => tag.cloneNode(true)));
    modalAction.href = action.href;
    modalAction.textContent = action.textContent;
    modalAction.target = "_blank";
    modalAction.rel = "noopener noreferrer";

    projectModal.hidden = false;
    projectModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(() => {
      projectModal.classList.add("is-open");
      modalCloseButton.focus();
    });
  };

  document.querySelectorAll("[data-project-details]").forEach((trigger) => {
    trigger.addEventListener("click", () => openProjectModal(trigger));
  });

  modalCloseButton.addEventListener("click", closeProjectModal);
  projectModal.addEventListener("click", (event) => {
    if (event.target === projectModal) {
      closeProjectModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (projectModal.hidden) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeProjectModal();
      return;
    }

    if (event.key === "Tab") {
      const focusableElements = [...projectModal.querySelectorAll("button:not(:disabled), a[href]")];
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  });
}

document.querySelectorAll("[data-copy-email]").forEach((copyButton) => {
  const defaultLabel = copyButton.textContent;
  let resetTimer;

  copyButton.addEventListener("click", async () => {
    const email = copyButton.dataset.copyEmail;
    window.clearTimeout(resetTimer);

    try {
      await navigator.clipboard.writeText(email);
      copyButton.textContent = "Copied ✓";
    } catch (error) {
      copyButton.textContent = "Copy failed";
      console.error("Could not copy the email address to the clipboard.", error);
    }

    resetTimer = window.setTimeout(() => {
      copyButton.textContent = defaultLabel;
    }, 2000);
  });
});

const revealTargetSelector = [
  "main > section:not(.hero)",
  "main > section .hero-content",
  "main > section .hero-visual",
  "main > section .section-heading",
  "main > section .card",
].join(", ");
const revealTargets = [...document.querySelectorAll(revealTargetSelector)];
const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

if (revealTargets.length && "IntersectionObserver" in window && !prefersReducedMotion) {
  document.documentElement.classList.add("has-scroll-reveal");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.02,
  });
  const initiallyVisible = [];

  revealTargets.forEach((target) => {
    target.dataset.scrollReveal = "true";
    const staggerGroup = target.closest(".hero-grid, .content-grid, .project-grid, .contact-grid, .quest-grid, .volunteer-list")
      || target.parentElement;
    const siblings = [...staggerGroup.querySelectorAll(revealTargetSelector)];
    target.style.setProperty("--scroll-reveal-delay", `${Math.min(siblings.indexOf(target) + 1, 3) * 100}ms`);

    const bounds = target.getBoundingClientRect();
    if (bounds.top < window.innerHeight * 0.92 && bounds.bottom > 0) {
      initiallyVisible.push(target);
    } else {
      revealObserver.observe(target);
    }
  });

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      initiallyVisible.forEach((target) => target.classList.add("is-revealed"));
    });
  });
}

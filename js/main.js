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

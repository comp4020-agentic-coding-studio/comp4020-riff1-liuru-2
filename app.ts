// 六如庵 as a CD-ROM multimedia shrine: every full-page navigation gets a
// "reading from disc" beat instead of an instant jump, the way Myst-era
// HyperCard/Director titles paused on a spinning disc between screens.
// Degrades cleanly: with this script absent or blocked, every link below is
// a plain <a href>, so navigation still works with zero JavaScript.

const loader = document.querySelector<HTMLElement>("[data-disc-loader]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function goTo(href: string): void {
  window.location.href = href;
}

if (loader) {
  const label = loader.querySelector<HTMLElement>("[data-loader-label]");

  document.querySelectorAll<HTMLAnchorElement>('a[href$=".html"], a[href="./"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || link.target === "_blank") return;

      event.preventDefault();

      if (reduceMotion) {
        goTo(href);
        return;
      }

      if (label) {
        const name = link.dataset.discName ?? link.textContent?.trim() ?? "next room";
        label.textContent = `reading ${name} from disc…`;
      }

      loader.classList.remove("is-booted");
      loader.classList.add("is-leaving");
      window.setTimeout(() => goTo(href), 620);
    });
  });
}

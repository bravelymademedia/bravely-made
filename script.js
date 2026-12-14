const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-button]");
const menu = document.querySelector("[data-menu]");
const modal = document.querySelector("[data-video-modal]");
const videoFrame = document.querySelector("[data-video-frame]");
const modalClose = document.querySelector("[data-modal-close]");
const contactForm = document.querySelector("[data-contact-form]");

// Add a background to the navigation once it leaves the hero's top edge.
function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 30);
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

// Mobile navigation.
menuButton.addEventListener("click", () => {
  const isOpen = menu.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("modal-open", isOpen);
});

menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menu.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("modal-open");
  });
});

// Reveal sections gently as they enter the screen.
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

// Open portfolio films without sending the visitor away from the page.
document.querySelectorAll("[data-video]").forEach((button) => {
  button.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = button.dataset.video;
    iframe.title = button.dataset.title;
    iframe.allow = "autoplay; fullscreen; picture-in-picture";
    iframe.allowFullscreen = true;

    videoFrame.replaceChildren(iframe);
    modal.showModal();
    document.body.classList.add("modal-open");
  });
});

function closeVideo() {
  modal.close();
  videoFrame.replaceChildren();
  document.body.classList.remove("modal-open");
}

modalClose.addEventListener("click", closeVideo);
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeVideo();
  }
});
modal.addEventListener("close", () => {
  videoFrame.replaceChildren();
  document.body.classList.remove("modal-open");
});

// A static website cannot send email by itself, so this prepares a message
// Prepare a polished project inquiry in the visitor's preferred email app.
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = formData.get("name").trim();
  const email = formData.get("email").trim();
  const project = formData.get("project").trim();

  const subject = encodeURIComponent(
    `New Bravely Made Media project inquiry from ${name}`
  );

  const body = encodeURIComponent(
`Hi Daniel,

I'm reaching out through the Bravely Made Media website about a potential project.

Name: ${name}
Email: ${email}

Project details:
${project}

Thanks,
${name}`
  );

  window.location.href =
    `mailto:bravelymademedia@gmail.com?subject=${subject}&body=${body}`;
});

const filmCards = Array.from(document.querySelectorAll(".film-card"));
const loadMoreButton = document.querySelector("[data-load-more]");
const filterBar = document.querySelector("[data-film-filters]");
const filmsPerPage = 7;

let visibleFilmCount = filmsPerPage;
let activeCategory = "All";

// Each card's category is the label above its title (Narrative, Documentary...).
function filmCategory(card) {
  const label = card.querySelector(".film-details p");
  return label ? label.textContent.trim() : "";
}

function updateVisibleFilms() {
  const matchingCards = filmCards.filter(
    (card) => activeCategory === "All" || filmCategory(card) === activeCategory
  );

  filmCards.forEach((card) => {
    const position = matchingCards.indexOf(card);
    card.hidden = position === -1 || position >= visibleFilmCount;
  });

  if (loadMoreButton) {
    loadMoreButton.hidden = visibleFilmCount >= matchingCards.length;
  }
}

// Build one filter button per category, in the order the films appear,
// so a new category (for example, Music Video) gets a button automatically.
const categories = [...new Set(filmCards.map(filmCategory).filter(Boolean))];

if (filterBar && categories.length > 1) {
  ["All", ...categories].forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "film-filter";
    button.textContent = category;
    button.setAttribute("aria-pressed", String(category === activeCategory));

    button.addEventListener("click", () => {
      activeCategory = category;
      visibleFilmCount = filmsPerPage;

      filterBar.querySelectorAll(".film-filter").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });

      updateVisibleFilms();
    });

    filterBar.append(button);
  });

  filterBar.hidden = false;
}

if (loadMoreButton) {
  loadMoreButton.addEventListener("click", () => {
    visibleFilmCount += filmsPerPage;
    updateVisibleFilms();
  });
}

updateVisibleFilms();

document.querySelector("[data-year]").textContent = new Date().getFullYear();

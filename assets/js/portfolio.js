import "./theme.js";
import { projectConfig } from "./config.js";
// import "./loader.js";

console.info("portfolio.js ok.");

/* Set to false to keep the browser's usual scroll position after a refresh. */
const scrollToTopOnRefresh = true;

history.scrollRestoration = scrollToTopOnRefresh ? "manual" : "auto";

const learnMoreBtn = document.querySelector(".learn-more-btn");

const projectDetails = document.querySelector(".project-details");

const detailsCloseBtn = document.querySelector(".project-details-close");

const testProjectBtn = document.querySelector(".project-test-btn");

const projectTestUrl = projectConfig.testUrls[projectDetails?.id.toLowerCase()] ?? "";

if (testProjectBtn) {

   testProjectBtn.disabled = !projectTestUrl;

   if (projectTestUrl) {
      testProjectBtn.addEventListener("click", () => window.location.assign(projectTestUrl));
   }

}

const screens = [...document.querySelectorAll(".screen")];

const lightbox = document.querySelector(".lightbox");

const lightboxImage = document.querySelector(".lightbox-image");

const lightboxClose = document.querySelector(".lightbox-close");

const prevBtn = document.querySelector(".prev");

const nextBtn = document.querySelector(".next");

let currentImageIndex = 0;

/* =========================
   AUTO OPEN PROJECT DETAILS
   ========================= */

const urlParams = new URLSearchParams(window.location.search);

const project = urlParams.get("project");

function smoothlyScrollTo(top) {

   const startTop = window.scrollY;
   const distance = top - startTop;

   if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(distance) < 1) {
      window.scrollTo(0, top);
      return;
   }

   const duration = 1100;
   const startedAt = performance.now();
   const root = document.documentElement;
   const previousScrollBehavior = root.style.scrollBehavior;
   root.style.scrollBehavior = "auto";

   function animateScroll(now) {

      const progress = Math.min((now - startedAt) / duration, 1);
      const easedProgress = progress < 0.5
         ? 4 * progress ** 3
         : 1 - ((-2 * progress + 2) ** 3) / 2;

      window.scrollTo(0, startTop + distance * easedProgress);

      if (progress < 1) {
         requestAnimationFrame(animateScroll);
      } else {
         root.style.scrollBehavior = previousScrollBehavior;
      }

   }

   requestAnimationFrame(animateScroll);

}

/* =========================
   CODEX C2 ADDITION: PROJECT DETAILS
   ========================= */

function setProjectDetailsState(isOpen) {

   if (!projectDetails || !learnMoreBtn) return;

   projectDetails.classList.toggle("is-open", isOpen);

   learnMoreBtn.setAttribute("aria-expanded", String(isOpen));

   projectDetails.setAttribute("aria-hidden", String(!isOpen));

   learnMoreBtn.textContent = isOpen ? "Reduce" : "Learn more";

   if (isOpen) {

      requestAnimationFrame(() => {

         const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
         const detailsTop = projectDetails.getBoundingClientRect().top + window.scrollY;

         smoothlyScrollTo(Math.max(0, detailsTop - headerHeight));

      });

   }

}

learnMoreBtn?.addEventListener("click", () => {

   setProjectDetailsState(!projectDetails.classList.contains("is-open"));

});

/* Open and scroll to the project requested by the incoming link. */
const navigationType = performance.getEntriesByType("navigation")[0]?.type;
const isPageRefresh = navigationType === "reload" || performance.navigation?.type === 1;
const keepOpenProjectId = projectConfig.keepOpenProjectId?.toLowerCase();
const shouldKeepProjectOpen = projectDetails
   && keepOpenProjectId
   && projectDetails.id.toLowerCase() === keepOpenProjectId;

if (shouldKeepProjectOpen) {
   setProjectDetailsState(true);
} else if (isPageRefresh && scrollToTopOnRefresh) {
   window.addEventListener("pageshow", () => {
      requestAnimationFrame(() => {
         window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      });
   }, { once: true });
} else if (!isPageRefresh && projectDetails && projectDetails.id.toLowerCase() === project?.toLowerCase()) {
   setProjectDetailsState(true);
}

detailsCloseBtn?.addEventListener("click", () => {

   setProjectDetailsState(false);

   // OPTIONAL CLOSE-ACTION SCROLL: uncomment to return to the page top when closing details.
   // smoothlyScrollTo(0);
   // END OPTIONAL CLOSE-ACTION SCROLL.

   learnMoreBtn?.focus({ preventScroll: true });

});

/* =========================
   CODEX C2 ADDITION: GALLERY LIGHTBOX
   ========================= */

function updateLightboxImage() {

   const screen = screens[currentImageIndex];

   if (!screen || !lightboxImage) return;

   lightboxImage.src = screen.src;

   lightboxImage.alt = screen.alt || "Project preview image";

}

function openLightbox(index) {

   if (!lightbox || !screens.length) return;

   currentImageIndex = index;

   updateLightboxImage();

   lightbox.classList.add("is-open");

   lightbox.setAttribute("aria-hidden", "false");

   document.body.classList.add("no-scroll");

   lightboxClose?.focus();

}

function closeLightbox() {

   if (!lightbox) return;

   lightbox.classList.remove("is-open");

   lightbox.setAttribute("aria-hidden", "true");

   document.body.classList.remove("no-scroll");

}

function showNextImage(direction) {

   if (!screens.length) return;

   currentImageIndex = (currentImageIndex + direction + screens.length) % screens.length;

   updateLightboxImage();

}

screens.forEach((screen, index) => {

   screen.addEventListener("click", () => openLightbox(index));

});

lightboxClose?.addEventListener("click", closeLightbox);

prevBtn?.addEventListener("click", () => showNextImage(-1));

nextBtn?.addEventListener("click", () => showNextImage(1));

lightbox?.addEventListener("click", event => {

   if (event.target === lightbox) closeLightbox();

});

document.addEventListener("keydown", event => {

   if (!lightbox?.classList.contains("is-open")) return;

   if (event.key === "Escape") closeLightbox();

   if (event.key === "ArrowLeft") showNextImage(-1);

   if (event.key === "ArrowRight") showNextImage(1);

});

/* =========================
   CODEX C2 ADDITION: PROJECT RATING STORAGE
   ========================= */

// const ratingBlocks = document.querySelectorAll("[data-project-rating]");

// function getRatings() {

//    return JSON.parse(localStorage.getItem("portfolio-project-ratings") || "{}");

// }

// function saveRating(projectId, rating) {

//    const ratings = getRatings();

//    ratings[projectId] = {

//       rating,

//       updatedAt: new Date().toISOString()

//    };

//    localStorage.setItem("portfolio-project-ratings", JSON.stringify(ratings));

// }

// ratingBlocks.forEach(block => {

//    const projectId = block.dataset.projectRating;

//    const buttons = block.querySelectorAll(".rating-btn");

//    const feedback = block.querySelector(".rating-feedback");

//    const storedRating = getRatings()[projectId]?.rating;

//    function paintRating(rating) {

//       buttons.forEach(button => {

//          const isSelected = Number(button.dataset.rating) <= rating;

//          button.classList.toggle("is-selected", isSelected);

//          button.setAttribute("aria-pressed", String(Number(button.dataset.rating) === rating));

//       });

//       if (feedback) feedback.textContent = rating ? `Saved rating: ${rating}/5.` : "";

//    }

//    paintRating(Number(storedRating) || 0);

//    buttons.forEach(button => {

//       button.addEventListener("click", () => {

//          const rating = Number(button.dataset.rating);

//          saveRating(projectId, rating);

//          paintRating(rating);

//       });

//    });

// });

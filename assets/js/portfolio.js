import "./theme.js";
import { devConfig, projectConfig } from "./config.js";
// import "./loader.js";

console.info("portfolio.js ok.");

const backTopBtn = document.getElementById("back-to-top");
backTopBtn?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
window.addEventListener("scroll", () => backTopBtn?.classList.toggle("show", window.scrollY > 300), { passive: true });

// Use explicit scroll restoration so the viewport can be restored after the panel is reopened.
history.scrollRestoration = devConfig.preserveProjectViewOnRefresh ? "manual" : "auto";

const refreshScrollStorageKey = `portfolio-scrollY:${window.location.pathname}${window.location.search}`;
const refreshDetailsStateKey = `portfolio-details-open:${window.location.pathname}${window.location.search}`;
function savePortfolioScrollPosition() {
   if (devConfig.preserveProjectViewOnRefresh) {
      sessionStorage.setItem(refreshScrollStorageKey, String(window.scrollY));
      if (projectDetails) sessionStorage.setItem(refreshDetailsStateKey, String(projectDetails.classList.contains("is-open")));
   }
}
window.addEventListener("pagehide", savePortfolioScrollPosition);
window.addEventListener("beforeunload", savePortfolioScrollPosition);
let scrollSaveTimer = null;
window.addEventListener("scroll", () => {
   if (!devConfig.preserveProjectViewOnRefresh) return;
   clearTimeout(scrollSaveTimer);
   scrollSaveTimer = setTimeout(savePortfolioScrollPosition, 100);
}, { passive: true });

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

function setProjectDetailsState(isOpen, shouldScroll = true) {

   if (!projectDetails || !learnMoreBtn) return;

   projectDetails.classList.toggle("is-open", isOpen);

   learnMoreBtn.setAttribute("aria-expanded", String(isOpen));

   projectDetails.setAttribute("aria-hidden", String(!isOpen));
   projectDetails.inert = !isOpen;

   learnMoreBtn.textContent = isOpen ? "Reduce" : "Learn more";

   if (isOpen && shouldScroll) {

      requestAnimationFrame(() => {

         // BEGIN OPTIONAL AUTO-SCROLL TO PROJECT DETAILS

         const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;

         const detailsTop = projectDetails.getBoundingClientRect().top + window.scrollY;

         smoothlyScrollTo(Math.max(0, detailsTop - headerHeight));

         // END OPTIONAL AUTO-SCROLL TO PROJECT DETAILS

      });

   }

}

learnMoreBtn?.addEventListener("click", () => {

   setProjectDetailsState(!projectDetails.classList.contains("is-open"));

});

/* Open and scroll to the project requested by the incoming link. */

const projectLinkArrivalKey = "portfolio-project-link-arrival";
const navigationType = performance.getEntriesByType("navigation")[0]?.type;
const isPageRefresh = navigationType === "reload" || performance.navigation?.type === 1;
const linkArrivalMatchesProject = sessionStorage.getItem(projectLinkArrivalKey)?.toLowerCase() === project?.toLowerCase();
const storedScrollY = devConfig.preserveProjectViewOnRefresh
   ? sessionStorage.getItem(refreshScrollStorageKey)
   : null;
const arrivedFromProjectLink = !isPageRefresh
   && storedScrollY === null
   && linkArrivalMatchesProject;
const savedScrollY = arrivedFromProjectLink ? null : storedScrollY;
const savedDetailsState = isPageRefresh && devConfig.preserveProjectViewOnRefresh
   ? sessionStorage.getItem(refreshDetailsStateKey)
   : null;
sessionStorage.removeItem(projectLinkArrivalKey);

if (arrivedFromProjectLink) sessionStorage.removeItem(refreshScrollStorageKey);

if (savedScrollY !== null) {
   sessionStorage.removeItem(refreshScrollStorageKey);
   window.addEventListener("pageshow", async () => {
      await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
      await document.fonts?.ready;
      requestAnimationFrame(() => {
         window.scrollTo({ top: Number(savedScrollY), left: 0, behavior: "instant" });
      });
   }, { once: true });
}

const keepOpenProjectId = projectConfig.keepOpenProjectId?.toLowerCase();

const shouldKeepProjectOpen = projectDetails && keepOpenProjectId && projectDetails.id.toLowerCase() === keepOpenProjectId;

if (isPageRefresh && savedDetailsState !== null) {
   setProjectDetailsState(savedDetailsState === "true", false);
} else if (shouldKeepProjectOpen && devConfig.keepProjectDetailsOpen) {
   setProjectDetailsState(true, arrivedFromProjectLink && devConfig.scrollToProjectDetails);
} else if (arrivedFromProjectLink && projectDetails) {
   setProjectDetailsState(true, devConfig.scrollToProjectDetails);
} else {
   setProjectDetailsState(false, false);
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

/* Mouse/pen drag with direct pointer tracking and natural momentum on release. */
const gallery = document.querySelector(".gallery");
let galleryPointerDown = false;
let galleryIsDragging = false;
let suppressGalleryClick = false;
let galleryVelocity = 0;
let galleryLastX = 0;
let galleryLastMoveAt = 0;
let galleryInertiaFrame = null;
let galleryStartX = 0;

screens.forEach(screen => {
   screen.draggable = false;
});

gallery?.addEventListener("pointerdown", event => {
   if (event.pointerType === "touch" || event.button !== 0) return;

   if (galleryInertiaFrame !== null) cancelAnimationFrame(galleryInertiaFrame);
   galleryInertiaFrame = null;
   galleryPointerDown = true;
   galleryIsDragging = false;
   galleryStartX = event.clientX;
   galleryLastX = event.clientX;
   galleryLastMoveAt = performance.now();
   galleryVelocity = 0;
});

document.addEventListener("pointermove", event => {
   if (!galleryPointerDown) return;

   const now = performance.now();
   const deltaX = galleryLastX - event.clientX;
   if (!galleryIsDragging && Math.abs(event.clientX - galleryStartX) > 4) {
      galleryIsDragging = true;
      gallery.classList.add("is-dragging");
   }
   if (!galleryIsDragging) return;

   event.preventDefault();
   gallery.scrollLeft += deltaX;
   const elapsed = Math.max(1, now - galleryLastMoveAt);
   const sampledVelocity = deltaX / elapsed;
   galleryVelocity = Math.max(-2.5, Math.min(2.5, galleryVelocity * .65 + sampledVelocity * .35));
   galleryLastX = event.clientX;
   galleryLastMoveAt = now;
}, { passive: false });

function finishGalleryDrag() {
   if (!galleryPointerDown) return;

   galleryPointerDown = false;
   const wasDragging = galleryIsDragging;
   galleryIsDragging = false;
   gallery?.classList.remove("is-dragging");

   if (wasDragging) {
      suppressGalleryClick = true;
      requestAnimationFrame(() => { suppressGalleryClick = false; });

      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
         let previousFrameAt = performance.now();
         const coast = now => {
            const elapsed = Math.min(now - previousFrameAt, 32);
            previousFrameAt = now;
            gallery.scrollLeft += galleryVelocity * elapsed;
            galleryVelocity *= Math.pow(.94, elapsed / 16.67);
            if (Math.abs(galleryVelocity) > .025) galleryInertiaFrame = requestAnimationFrame(coast);
            else galleryInertiaFrame = null;
         };
         if (Math.abs(galleryVelocity) > .08) galleryInertiaFrame = requestAnimationFrame(coast);
      }
   }
}

document.addEventListener("pointerup", finishGalleryDrag);
document.addEventListener("pointercancel", finishGalleryDrag);

gallery?.addEventListener("click", event => {
   if (!suppressGalleryClick) return;
   event.preventDefault();
   event.stopImmediatePropagation();
   suppressGalleryClick = false;
}, true);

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

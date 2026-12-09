// Le menu est fixe (hors du flux) : le hero est décalé de sa hauteur via --menu-h
function syncMenuOffset() {
  const menu = document.querySelector(".menu");
  if (menu) {
    document.documentElement.style.setProperty(
      "--menu-h",
      menu.offsetHeight + "px",
    );
  }
}

// ===== VARIABLE POUR L'INSTANCE SCROLLSMOOTHER =====
let smoother;

// État partagé hero -> champ d'étoiles : 0 = ciel calme, 1 = vitesse lumière
const heroFx = { warp: 0 };

// Réglage système "réduire les animations" (accessibilité, WCAG 2.2.2 / 2.3.3)
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

// ===== FONCTION POUR DIVISER LE TEXTE EN LETTRES =====
function splitTextToChars(element) {
  // Traiter chaque mot séparément pour préserver les retours à la ligne
  const words = element.querySelectorAll(".word");

  words.forEach((word) => {
    const text = word.textContent.trim();
    word.innerHTML = "";

    text.split("").forEach((char) => {
      const span = document.createElement("span");
      span.className = "char";
      span.textContent = char;
      word.appendChild(span);
    });
  });
}

// ===== ANIMATION DU TEXTE =====
function animateHeroText() {
  const heroTitle = document.getElementById("heroTitle");

  // Diviser le texte en lettres individuelles (ligne par ligne)
  splitTextToChars(heroTitle);

  const chars = document.querySelectorAll(".hero-title .char");

  // Animation d'apparition de chaque lettre avec effet 3D subtil
  gsap.to(chars, {
    duration: 1,
    opacity: 1,
    y: 0,
    rotationX: 0,
    ease: "power3.out",
    stagger: {
      each: 0.03,
      from: "start",
    },
    onComplete: () => {
      // Une fois les lettres animées, positionner et animer l'étoile
      animateFloatingStar();

      // Activer le menu sticky maintenant que l'animation est terminée
      enableStickyMenu();
    },
  });

  // Effet de hover sur les lettres au survol
  chars.forEach((char) => {
    char.addEventListener("mouseenter", () => {
      gsap.to(char, {
        y: -10,
        color: "#ad45c6",
        duration: 0.3,
        ease: "power2.out",
      });
    });

    char.addEventListener("mouseleave", () => {
      gsap.to(char, {
        y: 0,
        color: "#ffffff",
        duration: 0.3,
        ease: "power2.out",
      });
    });
  });
}

// ===== ANIMATIONS SCROLLTRIGGER =====
function setupScrollAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  // Animation des titres de section
  gsap.utils.toArray(".section-title").forEach((title) => {
    gsap.to(title, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: title,
        start: "top 80%",
        end: "top 50%",
        toggleActions: "play none none none",
      },
    });
  });

  // Animation section À propos
  gsap.to(".about-text", {
    opacity: 1,
    x: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".about-text",
      start: "top 75%",
      toggleActions: "play none none none",
    },
  });

  gsap.to(".about-stats", {
    opacity: 1,
    x: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".about-stats",
      start: "top 75%",
      toggleActions: "play none none none",
      onEnter: () => animateCounters(),
    },
  });

  // Lazy loading des backgrounds ::before via ajout de la classe .bg-loaded
  const revealImages = document.querySelectorAll(".project-reveal-image");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("bg-loaded");
            // Ajouter aussi la classe pour l'animation moderne
            setTimeout(() => {
              entry.target.classList.add("is-visible");
            }, 200);
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px 200px 0px", threshold: 0.05 },
    );
    revealImages.forEach((el) => observer.observe(el));
  } else {
    // Fallback si IntersectionObserver non supporté
    revealImages.forEach((el) => {
      el.classList.add("bg-loaded");
      el.classList.add("is-visible");
    });
  }

  // Animation des projets au scroll (contenu et numéro seulement)
  gsap.utils.toArray(".project-item").forEach((item, index) => {
    const content = item.querySelector(".project-content");
    const number = item.querySelector(".project-number");

    // Animation du contenu
    gsap.from(content, {
      scrollTrigger: {
        trigger: item,
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
      opacity: 0,
      y: 50,
      duration: 1,
      ease: "power3.out",
      immediateRender: false,
    });

    // Animation du numéro
    gsap.from(number, {
      scrollTrigger: {
        trigger: item,
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
      opacity: 0,
      scale: 0.6,
      duration: 1,
      ease: "back.out(1.5)",
      immediateRender: false,
    });
  });

  // Animation du ver dans la section contact
  const pathContact = document.getElementById("wormPathContact");
  const circleContact = document.getElementById("movingCircleContact");
  const wormWrapContact = document.querySelector(".worm-wrap-contact");
  const svgContact = document.querySelector(".worm-path-svg-contact");

  if (
    pathContact &&
    circleContact &&
    wormWrapContact &&
    svgContact &&
    !prefersReducedMotion
  ) {
    const pathLength = pathContact.getTotalLength();
    const viewBox = svgContact.viewBox.baseVal;

    gsap.to(circleContact, {
      scrollTrigger: {
        trigger: wormWrapContact,
        start: "top center",
        end: "bottom center",
        scrub: 1,
        toggleActions: "play none none reset",
        onUpdate: (self) => {
          const progress = self.progress;
          const point = pathContact.getPointAtLength(progress * pathLength);

          // Recalculer à chaque frame pour avoir la position actuelle
          const currentSvgRect = svgContact.getBoundingClientRect();
          const scaleX = currentSvgRect.width / viewBox.width;
          const scaleY = currentSvgRect.height / viewBox.height;

          const realX = currentSvgRect.left + point.x * scaleX;
          const realY = currentSvgRect.top + point.y * scaleY;

          let opacity = 0;
          let circleScale = 1;
          let holeOpacity = 0;
          let holeScale = 1;

          // Masquer complètement si hors de la zone
          if (progress <= 0 || progress >= 1) {
            opacity = 0;
            holeOpacity = 0;
          } else if (progress < 0.25) {
            opacity = progress / 0.25;
            holeOpacity = 0;
          } else if (progress > 0.75) {
            // Phase de disparition : le trou apparaît et le cercle rétrécit
            const fadeProgress = (progress - 0.75) / 0.25;
            opacity = 1 - fadeProgress;
            circleScale = 1 - fadeProgress * 0.5; // Le cercle rétrécit de 50%
            holeOpacity = fadeProgress * 0.8; // Le trou apparaît progressivement
            holeScale = 1 + fadeProgress * 1.5; // Le trou grandit de 150%
          } else {
            opacity = 1;
            holeOpacity = 0;
          }

          // console.log("Position:", { realX, realY, progress, opacity });

          // Animer le cercle
          gsap.set(circleContact, {
            left: realX + "px",
            top: realY + "px",
            rotation: progress * 360 * 2,
            opacity: opacity,
            scale: circleScale,
            display: opacity > 0 ? "block" : "none",
            visibility: opacity > 0 ? "visible" : "hidden",
          });

          // Animer le trou noir
          const blackHole = document.getElementById("blackHole");
          if (blackHole && holeOpacity > 0) {
            gsap.set(blackHole, {
              left: realX + "px",
              top: realY + "px",
              opacity: holeOpacity,
              scale: holeScale,
              display: "block",
              visibility: "visible",
            });
          } else if (blackHole) {
            gsap.set(blackHole, {
              display: "none",
              visibility: "hidden",
            });
          }
        },
        onLeave: () => gsap.set(circleContact, { opacity: 0, display: "none" }),
        onEnterBack: () => gsap.set(circleContact, { display: "block" }),
        onLeaveBack: () =>
          gsap.set(circleContact, { opacity: 0, display: "none" }),
      },
    });
  }

  // Bouton retour en haut
  const scrollToTopBtn = document.getElementById("scrollToTop");

  if (scrollToTopBtn) {
    // Afficher/masquer le bouton au scroll
    window.addEventListener("scroll", () => {
      if (window.scrollY > 300) {
        scrollToTopBtn.classList.add("visible");
      } else {
        scrollToTopBtn.classList.remove("visible");
      }
    });

    // Retour en haut au clic
    scrollToTopBtn.addEventListener("click", () => {
      if (smoother) {
        smoother.scrollTo(0, true);
      } else {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    });
  }

  // Animation section contact
  gsap.to(".contact-info", {
    opacity: 1,
    x: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".contact-info",
      start: "top 75%",
      toggleActions: "play none none none",
    },
  });

  gsap.to(".contact-form", {
    opacity: 1,
    x: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".contact-form",
      start: "top 75%",
      toggleActions: "play none none none",
    },
  });
}

// ===== ANIMATION DES COMPTEURS =====
function animateCounters() {
  const counters = document.querySelectorAll(".stat-number");

  counters.forEach((counter) => {
    const target = parseInt(counter.getAttribute("data-target"));
    const duration = 2;

    gsap.to(counter, {
      innerHTML: target,
      duration: duration,
      ease: "power2.out",
      snap: { innerHTML: 1 },
      onUpdate: function () {
        counter.innerHTML = Math.ceil(counter.innerHTML);
      },
    });
  });
}

// ===== SMOOTH SCROLL POUR NAVIGATION =====
function setupSmoothScroll() {
  document.querySelectorAll('nav a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));

      if (target) {
        let offset = 0;
        if (target.id !== "competences") {
          const title = target.querySelector(".section-title, h2");
          let titleTop = 0;
          for (
            let el = title;
            el && target.contains(el) && el !== target;
            el = el.offsetParent
          ) {
            titleTop += el.offsetTop;
          }
          const menuH = document.querySelector(".menu")?.offsetHeight || 80;
          offset = menuH + 24 - titleTop;
        }

        if (smoother) {
          smoother.scrollTo(target, true, `top ${offset}px`);
        } else {
          // Sans ScrollSmoother (animations réduites) : saut direct, sans défilement animé
          window.scrollTo({
            top: target.getBoundingClientRect().top + window.scrollY - offset,
            behavior: "auto",
          });
        }
      }
    });
  });
}

// ===== ANIMATION DU CERCLE 3D LE LONG DU VER =====
function animateWormPath() {
  const path = document.getElementById("wormPath");
  const circle = document.getElementById("movingCircle");
  const section = document.querySelector(".worm-animation-section");
  const svg = document.querySelector(".worm-path-svg");

  if (!path || !circle || !section || !svg || prefersReducedMotion) {
    console.log("Éléments manquants:", { path, circle, section, svg });
    return;
  }

  const pathLength = path.getTotalLength();
  const viewBox = svg.viewBox.baseVal;

  gsap.to(circle, {
    scrollTrigger: {
      trigger: section,
      start: "top center",
      end: "bottom center",
      scrub: 1,
      onUpdate: (self) => {
        // Calculer la position le long du chemin
        const progress = self.progress;
        const point = path.getPointAtLength(progress * pathLength);

        // Recalculer les échelles à chaque frame pour supporter le redimensionnement
        const currentSvgRect = svg.getBoundingClientRect();
        const scaleX = currentSvgRect.width / viewBox.width;
        const scaleY = currentSvgRect.height / viewBox.height;

        // Convertir les coordonnées SVG en coordonnées absolues de la page
        const realX = currentSvgRect.left + point.x * scaleX;
        const realY = currentSvgRect.top + point.y * scaleY;

        // Calculer l'opacity en fonction de la progression
        // Disparaît aux extrémités (0-10% et 90-100%)
        let opacity = 1;
        if (progress < 0.1) {
          opacity = progress / 0.1; // Fade in
        } else if (progress > 0.9) {
          opacity = (1 - progress) / 0.1; // Fade out
        }

        // Positionner le cercle (centré sur le point)
        gsap.set(circle, {
          left: realX + "px",
          top: realY + "px",
          xPercent: -50,
          yPercent: -50,
          rotation: progress * 360 * 2,
          opacity: opacity,
          display: "block",
        });
      },
      onLeave: () => gsap.set(circle, { opacity: 0, display: "none" }),
      onEnterBack: () => gsap.set(circle, { opacity: 1, display: "block" }),
      onLeaveBack: () => gsap.set(circle, { opacity: 0, display: "none" }),
    },
  });
}

// ===== ÉLÉMENTS FLOTTANTS (section À propos) =====
// Pas de data-speed sur ces éléments : ce sont ces tweens qui les déplacent
// (sinon ScrollSmoother et GSAP écrivent tous deux la propriété transform).
function animateFloatingElements() {
  const circle1 = document.querySelector(".circle-1");
  const circle2 = document.querySelector(".circle-2");
  const shapeO = document.querySelector(".float-shape");
  const floatGlobe = document.querySelector(".float-globe");
  const items = [floatGlobe, circle1, circle2, shapeO].filter(Boolean);
  if (!items.length || prefersReducedMotion) return;

  const scrollConfig = {
    trigger: ".about-section",
    start: "top 80%",
    end: "bottom 20%",
    // ScrollSmoother lisse déjà le scroll : un scrub avec délai s'y ajoute et
    // fait "ramer" les éléments (rattrapage en saccades, surtout après un clic
    // sur une ancre du menu).
    scrub: true,
  };

  // ease "none" : avec l'ease par défaut (power1.out) le mouvement est
  // 2x plus rapide au début de la section puis se fige, ce qui donne des
  // à-coups pendant la descente. Linéaire = vitesse constante avec le scroll.
  const scrubDefaults = { ease: "none", scrollTrigger: scrollConfig };

  // Apparition en fondu à l'entrée de la section
  gsap.to(items, {
    opacity: 1,
    duration: 0.8,
    stagger: 0.2,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".about-section",
      start: "top 80%",
      toggleActions: "play none none none",
    },
  });

  // Globe : traverse la section de gauche à droite en tournant
  if (floatGlobe) {
    gsap.to(floatGlobe, {
      x: "120vw",
      rotation: 360,
      ...scrubDefaults,
    });
  }

  // Cercle 1 : déplacement diagonal
  gsap.to(circle1, {
    x: "-120vw",
    y: -200,
    rotation: 180,
    scale: 1.5,
    ...scrubDefaults,
  });

  // Cercle 2 : déplacement vertical
  gsap.to(circle2, {
    y: 400,
    x: -100,
    scale: 0.5,
    ...scrubDefaults,
  });

  // Le "O" : rotation et déplacement
  gsap.to(shapeO, {
    x: -300,
    y: 500,
    rotation: 720,
    scale: 0.5,
    ...scrubDefaults,
  });
}
// ===== INITIALISATION =====
window.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Empêche le navigateur de sauter directement à une ancre (#section) au
  // chargement : ScrollSmoother/ScrollTrigger doivent toujours calculer
  // leurs positions en partant du haut de la page (sinon les triggers déjà
  // "passés" comme celui du 1er chiffre de #competences se déclenchent
  // instantanément, avant même que l'utilisateur ait scrollé).
  if (window.location.hash) {
    history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
  }
  window.scrollTo(0, 0);

  syncMenuOffset();
  // Recalcule la hauteur totale (ScrollSmoother + pins) une fois images et
  // polices chargées, sinon le bas de page (footer) peut être tronqué.
  window.addEventListener("load", () => {
    if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
  });
  let menuResizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(menuResizeTimer);
    menuResizeTimer = setTimeout(() => {
      syncMenuOffset();
      if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    }, 200);
  });

  // ===== VÉRIFICATION QUE GSAP ET LES PLUGINS SONT CHARGÉS =====
  if (typeof gsap === "undefined") {
    console.error("GSAP n'est pas chargé !");
    return;
  }
  if (typeof ScrollTrigger === "undefined") {
    console.error("ScrollTrigger n'est pas chargé !");
    return;
  }
  if (typeof ScrollSmoother === "undefined") {
    console.error("ScrollSmoother n'est pas chargé ! Vérifiez le CDN.");
    console.log("GSAP disponible:", typeof gsap !== "undefined");
    console.log(
      "ScrollTrigger disponible:",
      typeof ScrollTrigger !== "undefined",
    );
    return;
  }

  // ===== ENREGISTRER LES PLUGINS GSAP =====
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, ScrollSmoother);
  console.log("✅ Tous les plugins GSAP sont chargés et enregistrés");

  // ===== SORTIR LES ÉLÉMENTS "position: fixed" DE #smooth-content =====
  // ScrollSmoother applique un transform sur #smooth-content, ce qui devient
  // le containing block des descendants en position:fixed (spec CSS) et casse
  // leur positionnement par rapport à la fenêtre. On les remonte donc en
  // enfants directs de <body>, à côté de #smooth-wrapper.
  ["movingCircle", "movingCircleContact", "blackHole"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      document.body.appendChild(el);
      // État initial masqué pour éviter le flash en haut à gauche au chargement
      gsap.set(el, { opacity: 0, display: "none" });
    }
  });

  // ===== INITIALISER SCROLLSMOOTHER EN PREMIER =====
  // Animations réduites : scroll natif (ScrollSmoother + hero épinglé tremblaient)
  smoother = prefersReducedMotion
    ? null
    : ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.1, // Inertie modérée : au-delà de ~1.5 les scrub "traînent" et saccadent
        effects: true, // Active data-speed et data-lag
        smoothTouch: 0.1, // Smooth sur mobile (0.1 = léger, pour ne pas gêner)
        ignoreMobileResize: true, // Évite les bugs de resize sur mobile
      });

  console.log("✅ ScrollSmoother initialisé:", smoother);

  // Lancer l'animation du texte hero
  animateHeroText();

  // Lancer l'animation du globe tournant
  animateRotatingGlobe();

  // Lancer le champ d'étoiles et la galaxie du hero
  initStarfield();

  // Lancer l'animation du ver avec cercle 3D
  animateWormPath();

  // Initialiser le formulaire de contact
  initContactForm();

  // Lancer l'animation des éléments flottants
  animateFloatingElements();

  // Setup des animations scroll
  setupScrollAnimations();

  // Setup smooth scroll
  setupSmoothScroll();

  // Initialiser le menu mobile
  initMobileMenu();

  // Activer le suivi de section active dans le menu
  updateActiveMenuLink();

  // Initialiser l'effet Parallax 3D sur les projets
  initProjectParallax3D();

  // Lancer l'animation de la section compétences
  animateSkills();
});

// ===== GLOBE 3D DU HERO =====
function animateRotatingGlobe() {
  const globe = document.getElementById("rotatingGlobe");
  const globeContainer = document.getElementById("globeContainer");
  const heroTitle = document.querySelector(".hero-title");
  const floatingStar = document.getElementById("floatingStar");

  if (!globe || !globeContainer || !heroTitle) return;

  const reduceMotion = prefersReducedMotion;

  const PLAYBACK_RATE = 0.3; // 1 = vitesse d'origine (6,7 s/tour) ; 0.3 = ~22 s/tour
  globe.defaultPlaybackRate = PLAYBACK_RATE;
  globe.playbackRate = PLAYBACK_RATE;
  if (reduceMotion) globe.pause();

  // Apparition sur la vidéo elle-même : l'opacity du conteneur appartient à la
  // timeline de scroll (sinon elle mémorise 0 et le globe ne revient pas au
  // retour en haut de page).
  gsap.to(globe, { opacity: 1, duration: 1, delay: 1.2, ease: "power3.out" });

  const mainTimeline = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "+=170%", // le hero reste épinglé pendant toute la séquence
      pin: true,
      scrub: true,

      // La vidéo ne décode rien quand le hero n'est plus à l'écran
      onLeave: () => globe.pause(),
      onEnterBack: () => !reduceMotion && globe.play().catch(() => {}),
    },
  });

  // Chronologie en "écrans de scroll" (1 unité = 100 % de hauteur d'écran,
  // voir `end: "+=170%"`) : plongée, lueur + fond sombre, puis présentation.

  // Plongée : zoom au centre du globe, de plus en plus rapide
  mainTimeline.to(
    globeContainer,
    { scale: 6, ease: "power2.in", duration: 1.1 },
    0,
  );

  // Le globe fond quand il devient trop grand/flou, pendant que les étoiles
  // partent en traînées depuis le centre (voir initStarfield)
  mainTimeline.to(globeContainer, { opacity: 0, duration: 0.3 }, 0.6);
  mainTimeline.to(heroFx, { warp: 1, ease: "power1.in", duration: 0.4 }, 0.5);

  // Lueur au point de zoom maximal
  const portalFlash = document.querySelector(".portal-flash");
  if (portalFlash) {
    gsap.set(portalFlash, { scale: 0.5 });
    mainTimeline
      .to(portalFlash, { opacity: 0.7, duration: 0.2, ease: "power2.in" }, 0.75)
      .to(portalFlash, { scale: 1.6, duration: 0.4, ease: "none" }, 0.75)
      .to(portalFlash, { opacity: 0, duration: 0.2, ease: "power2.out" }, 0.95);
  }

  // Fond sombre qui s'ouvre au centre du globe, puis "Qui suis-je ? ..."
  const portalIris = document.querySelector(".portal-iris");
  const introLines = gsap.utils.toArray(".portal-intro p");
  if (portalIris) {
    mainTimeline.fromTo(
      portalIris,
      { scale: 0 },
      { scale: 1, duration: 0.55, ease: "power2.out", immediateRender: false },
      0.85,
    );
    // Les traînées sont masquées par le fond : on peut couper l'effet
    mainTimeline.to(heroFx, { warp: 0, duration: 0.15, ease: "none" }, 1.25);
    mainTimeline.fromTo(
      introLines,
      { y: 40, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.25, ease: "power2.out", stagger: 0.1 },
      1.15,
    );
  }

  // Temps de lecture de la présentation avant de quitter le hero
  mainTimeline.set({}, {}, 1.7);
  // Le titre sort dans la première moitié du scroll
  mainTimeline.to(heroTitle, { opacity: 0, y: -80, duration: 0.55 }, 0);
  mainTimeline.to(".scroll-indicator", { autoAlpha: 0, duration: 0.2 }, 0);

  if (floatingStar) {
    // fromTo + immediateRender:false : l'étoile est animée par ailleurs
    // (apparition + flottement), on ne touche à rien avant le 1er scroll
    mainTimeline.fromTo(
      floatingStar,
      { opacity: 1, y: 0 },
      { opacity: 0, y: -80, duration: 0.55, immediateRender: false },
      0,
    );
  }

  // Pré-chauffage GPU (voir .hero-portal.warming dans styles.css) : calques du
  // portail + premières images de l'effet "warp" du canvas. GSAP/ScrollTrigger
  // peut mémoriser cet état temporaire comme état de départ : on invalide la
  // timeline à la fin pour qu'elle relise l'état réel.
  const portal = document.querySelector(".hero-portal");
  if (portal && !reduceMotion) {
    portal.classList.add("warming");
    heroFx.warp = 0.02;
    setTimeout(() => {
      portal.classList.remove("warming");
      heroFx.warp = 0;
      // Remet l'état de repos (GSAP a pu écrire les valeurs pré-chauffées en
      // style en ligne), puis oublie les valeurs de départ mémorisées
      gsap.set(".portal-flash", { opacity: 0, scale: 0.5 });
      gsap.set(".portal-iris", { scale: 0 });
      mainTimeline.invalidate();
    }, 700);
  }
}

// ===== CHAMP D'ÉTOILES + GALAXIE (canvas léger, hero uniquement) =====
function initStarfield() {
  const canvas = document.getElementById("starfield");
  const hero = document.querySelector(".hero");
  if (!canvas || !hero) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = prefersReducedMotion;
  const isMobile = window.innerWidth < 768;
  const rand = (min, max) => min + Math.random() * (max - min);

  // Étoiles en coordonnées normalisées (0..1) : le resize ne les régénère pas
  const stars = Array.from({ length: isMobile ? 70 : 140 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(0.4, 1.5),
    alpha: rand(0.3, 0.9),
    speed: rand(0.6, 2.2),
    phase: rand(0, Math.PI * 2),
    drift: rand(0.002, 0.008),
    color: Math.random() < 0.25 ? "200, 170, 255" : "255, 255, 255",
    // Pour l'effet "warp" : direction fixe et distance au centre (0..1)
    angle: Math.random() * Math.PI * 2,
    depth: Math.random(),
  }));

  // Galaxie spirale dessinée UNE seule fois dans un canvas hors écran,
  // puis simplement tournée (drawImage) à chaque frame.
  const buildGalaxy = (size) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = size;
    const g = sprite.getContext("2d");
    const c = size / 2;

    const halo = g.createRadialGradient(c, c, 0, c, c, c);
    halo.addColorStop(0, "rgba(255, 225, 255, 0.55)");
    halo.addColorStop(0.15, "rgba(210, 120, 230, 0.3)");
    halo.addColorStop(0.5, "rgba(120, 60, 190, 0.12)");
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    g.fillStyle = halo;
    g.fillRect(0, 0, size, size);

    g.globalCompositeOperation = "lighter";
    const arms = 2;
    const count = isMobile ? 500 : 1000;
    const colors = ["255, 255, 255", "220, 170, 255", "255, 150, 220"];
    for (let i = 0; i < count; i++) {
      const t = Math.pow(Math.random(), 0.9);
      const radius = t * c * 0.95;
      const angle =
        t * 5 + (i % arms) * Math.PI + rand(-0.4, 0.4) * (1.1 - t * 0.6);
      const x = c + Math.cos(angle) * radius;
      const y = c + Math.sin(angle) * radius;
      g.fillStyle = `rgba(${colors[i % colors.length]}, ${rand(0.35, 0.9)})`;
      const s = rand(0.8, 2);
      g.fillRect(x, y, s, s);
    }
    return sprite;
  };

  let galaxy = null;
  let w = 0;
  let h = 0;
  let dpr = 1;
  let meteor = null;
  let nextMeteor = 3;
  let warpPhase = 0;
  let lastDraw = 0;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (!galaxy) galaxy = buildGalaxy(isMobile ? 360 : 560);
  };

  const draw = (time) => {
    const warp = heroFx.warp;
    const dt = Math.min(time - lastDraw, 0.1);
    lastDraw = time;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Galaxie : rotation lente, inclinée (scale Y) pour donner de la profondeur
    const gSize = Math.min(w, h) * (isMobile ? 0.9 : 0.75);
    ctx.save();
    ctx.globalAlpha = 0.9 * (1 - warp);
    ctx.translate(w * 0.8, h * 0.28);
    ctx.scale(1, 0.5);
    ctx.rotate(time * 0.02);
    ctx.drawImage(galaxy, -gSize / 2, -gSize / 2, gSize, gSize);
    ctx.restore();

    // Étoiles scintillantes
    for (const s of stars) {
      const y = (s.y + time * s.drift * 0.1) % 1;
      const a = s.alpha * (0.55 + 0.45 * Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(${s.color}, ${a * (1 - warp)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warp : les étoiles partent du centre vers les bords en s'étirant
    if (warp > 0.01) {
      warpPhase += warp * dt * 0.7;
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.hypot(cx, cy);
      const streak = 0.04 + warp * 0.14;
      ctx.lineCap = "round";
      for (const s of stars) {
        const cos = Math.cos(s.angle);
        const sin = Math.sin(s.angle);
        // 2 passages par étoile (depth et depth + 0.5) pour densifier
        for (let k = 0; k < 2; k++) {
          const u = (s.depth + k * 0.5 + warpPhase) % 1;
          const head = u * u * maxR; // accélère en s'approchant des bords
          const tailU = Math.max(u - streak, 0);
          const tail = tailU * tailU * maxR;
          ctx.strokeStyle = `rgba(${s.color}, ${Math.min(warp * 1.5, 1) * u})`;
          ctx.lineWidth = s.r * (0.6 + u * 1.4);
          ctx.beginPath();
          ctx.moveTo(cx + cos * tail, cy + sin * tail);
          ctx.lineTo(cx + cos * head, cy + sin * head);
          ctx.stroke();
        }
      }
    }

    // Étoile filante occasionnelle
    if (!meteor && time > nextMeteor) {
      meteor = { x: rand(0.1, 0.7) * w, y: rand(0, 0.35) * h, life: 0 };
    }
    if (meteor) {
      meteor.life += 0.025;
      const mx = meteor.x + meteor.life * 260;
      const my = meteor.y + meteor.life * 130;
      const fade = Math.sin(Math.min(meteor.life, 1) * Math.PI);
      const trail = ctx.createLinearGradient(mx, my, mx - 90, my - 45);
      trail.addColorStop(0, `rgba(255, 255, 255, ${fade})`);
      trail.addColorStop(1, "rgba(173, 69, 198, 0)");
      ctx.strokeStyle = trail;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx - 90, my - 45);
      ctx.stroke();
      if (meteor.life >= 1) {
        meteor = null;
        nextMeteor = time + rand(6, 12);
      }
    }
  };

  resize();

  if (reduceMotion) {
    draw(0);
    window.addEventListener("resize", () => {
      resize();
      draw(0);
    });
    return;
  }

  // Le canvas ne tourne que lorsque le hero est visible (et onglet actif)
  let visible = true;
  let last = 0;
  // IntersectionObserver plutôt que ScrollTrigger : le hero est épinglé, ses
  // bornes de scroll ne correspondent pas à sa durée réelle à l'écran.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }).observe(hero);
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  // ~30 fps suffisent pour du scintillement et une rotation lente
  gsap.ticker.add((time) => {
    // 30 fps au repos, pleine cadence pendant l'effet warp
    const minDelta = heroFx.warp > 0.01 ? 0 : 1 / 30;
    if (!visible || document.hidden || time - last < minDelta) return;
    last = time;
    draw(time);
  });
}
// ===== ANIMATION DE L'ÉTOILE FLOTTANTE =====
function animateFloatingStar() {
  const star = document.getElementById("floatingStar");
  // Chercher le "o" uniquement dans la première ligne
  const firstLine = document.querySelector(
    ".hero-title .title-line:first-child",
  );
  const chars = firstLine.querySelectorAll(".char");

  // Trouver le "o" de "Développement" (D-é-v-e-l-o = index 5)
  const targetChar = chars[5];

  if (targetChar) {
    // Fonction pour calculer et mettre à jour la position
    function updateStarPosition() {
      const hero = document.querySelector(".hero");

      // Utiliser offsetLeft/offsetTop pour position stable
      let charLeft = targetChar.offsetLeft;
      let charTop = targetChar.offsetTop;

      // Ajouter les offsets des parents jusqu'à .hero
      let parent = targetChar.offsetParent;
      while (parent && parent !== hero) {
        charLeft += parent.offsetLeft;
        charTop += parent.offsetTop;
        parent = parent.offsetParent;
      }

      // Position: centre du "o", 100px au-dessus, -40px pour centrer l'étoile
      const starX = charLeft + targetChar.offsetWidth / 2 - 40;
      const starY = charTop - 100;

      gsap.set(star, {
        position: "absolute",
        left: starX + "px",
        top: starY + "px",
      });
    }

    // Position initiale après un court délai
    setTimeout(() => {
      updateStarPosition();
      gsap.set(star, { visibility: "visible", opacity: 1 });

      // Timeline d'animation de l'étoile
      const starTimeline = gsap.timeline();

      // Apparition de l'étoile (déjà à opacity 1 via la timeline du hero :
      // on joue donc l'effet sur le scale)
      starTimeline.fromTo(
        star,
        { scale: 0.3 },
        { scale: 1, duration: 0.5, ease: "back.out(1.7)" },
      );

      // Rotation continue et flottement : seulement si les animations sont permises
      if (prefersReducedMotion) return;
      starTimeline
        .to(
          star,
          {
            rotation: 360,
            duration: 3,
            repeat: -1,
            ease: "none",
          },
          "-=0.3",
        )
        // Effet de flottement vertical
        .to(
          star,
          {
            yPercent: -8,
            duration: 1.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          },
          "-=3",
        );
    }, 100);

    // Recalculer la position quand on scroll vers le hero
    ScrollTrigger.create({
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      onEnter: updateStarPosition,
      onEnterBack: updateStarPosition,
    });
  }
}

// ===== GESTION DU FORMULAIRE DE CONTACT =====
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector(".submit-btn");
    const btnText = submitBtn.querySelector(".btn-text");
    const btnLoader = submitBtn.querySelector(".btn-loader");
    const formMessage = form.querySelector(".form-message");

    // Récupérer les données
    const formData = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      message: document.getElementById("message").value.trim(),
      honeypot: document.getElementById("honeypot").value,
    };

    // Validation basique côté client
    if (formData.name.length < 2) {
      showFormMessage("Le nom doit contenir au moins 2 caractères", "error");
      return;
    }

    if (!isValidEmail(formData.email)) {
      showFormMessage("Veuillez entrer un email valide", "error");
      return;
    }

    if (formData.message.length < 10) {
      showFormMessage(
        "Le message doit contenir au moins 10 caractères",
        "error",
      );
      return;
    }

    // État de chargement
    submitBtn.disabled = true;
    btnText.style.display = "none";
    btnLoader.style.display = "inline-block";
    formMessage.style.display = "none";

    try {
      const response = await fetch("contact.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showFormMessage(result.message, "success");
        form.reset();
      } else {
        showFormMessage(result.message || "Une erreur est survenue", "error");
      }
    } catch (error) {
      console.error("Erreur:", error);
      showFormMessage("Erreur de connexion. Veuillez réessayer.", "error");
    } finally {
      submitBtn.disabled = false;
      btnText.style.display = "inline";
      btnLoader.style.display = "none";
    }
  });

  function showFormMessage(message, type) {
    const formMessage = form.querySelector(".form-message");
    formMessage.textContent = message;
    formMessage.style.display = "block";
    formMessage.style.background =
      type === "success" ? "rgba(34, 197, 94, 0.1)" : "rgba(239, 68, 68, 0.1)";
    formMessage.style.color = type === "success" ? "#22c55e" : "#ef4444";
    formMessage.style.border = `1px solid ${
      type === "success" ? "#22c55e" : "#ef4444"
    }`;

    // Animation d'apparition
    gsap.fromTo(
      formMessage,
      { opacity: 0, y: -10 },
      { opacity: 1, y: 0, duration: 0.3 },
    );

    // Masquer après 5 secondes si succès
    if (type === "success") {
      setTimeout(() => {
        gsap.to(formMessage, {
          opacity: 0,
          y: -10,
          duration: 0.3,
          onComplete: () => {
            formMessage.style.display = "none";
          },
        });
      }, 5000);
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}

// ===== MENU MOBILE RESPONSIVE =====
function initMobileMenu() {
  const hamburger = document.getElementById("hamburger");
  const navMobileOverlay = document.getElementById("navMobileOverlay");
  const closeMenu = document.getElementById("closeMenu");
  const navMobileLinks = document.querySelectorAll(".nav-mobile a");

  if (!hamburger || !navMobileOverlay) return;

  // Fonction pour fermer le menu
  function closeMenuMobile() {
    hamburger.classList.remove("active");
    navMobileOverlay.classList.remove("active");
    hamburger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  // Toggle menu au clic du hamburger
  hamburger.addEventListener("click", () => {
    const isActive = hamburger.classList.toggle("active");
    navMobileOverlay.classList.toggle("active");
    hamburger.setAttribute("aria-expanded", isActive);

    // Bloquer le scroll quand le menu est ouvert
    document.body.style.overflow = isActive ? "hidden" : "";
  });

  // Fermer le menu au clic sur le bouton de fermeture
  if (closeMenu) {
    closeMenu.addEventListener("click", closeMenuMobile);
  }

  // Fermer le menu au clic sur un lien
  navMobileLinks.forEach((link) => {
    link.addEventListener("click", closeMenuMobile);
  });

  // Fermer le menu avec la touche Échap
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navMobileOverlay.classList.contains("active")) {
      closeMenuMobile();
    }
  });
}

// ===== ACTIVER LE MENU STICKY =====
function enableStickyMenu() {
  const menu = document.querySelector(".menu");
  if (!menu) return;

  // Observer le scroll pour rendre le menu sticky
  let ticking = false;

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrollTop =
          window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > 0) {
          menu.classList.add("sticky");
        } else {
          menu.classList.remove("sticky");
        }

        ticking = false;
      });

      ticking = true;
    }
  });
}

// ===== ACTIVER LE LIEN DU MENU SELON LA SECTION =====
// ScrollTrigger évite de lire getBoundingClientRect() de toutes les sections
// à chaque événement de scroll (lecture de layout = source de saccades).
function updateActiveMenuLink() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-desktop a, .nav-mobile a");

  const setActive = (hash) => {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === hash);
    });
  };

  // Accueil actif tout en haut de la page
  ScrollTrigger.create({
    start: 0,
    end: 100,
    onToggle: (self) => self.isActive && setActive("/"),
  });

  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: "top center",
      end: "bottom center",
      onToggle: (self) => self.isActive && setActive(`#${section.id}`),
    });
  });
}
// anim compétences - l'étoile tourne en continu à côté (vitesse liée au
// scroll grâce au scrub), pendant que les cartes s'enchaînent en douceur
// avec un effet de profondeur (scale + flou), sans rotation ni orbite.
function animateSkills() {
  const section = document.querySelector("#competences");
  const hub = document.querySelector(".wheel-hub");
  const cards = gsap.utils.toArray(".card-competence");
  const title = document.querySelector(".title-competences");

  if (!section || cards.length === 0) return;

  const headOf = (card) => card.querySelector(".skill-card-header h3");
  const bodyOf = (card) => card.querySelector(".skill-card-content");
  const itemsOf = (card) => card.querySelectorAll(".skill-item-modern");

  // Réduction des animations : pas d'épinglage ni de défilement piloté par
  // le scroll. Toutes les compétences sont affichées d'un coup, lisibles
  // en scrollant normalement (voir aussi le bloc prefers-reduced-motion du CSS).
  if (prefersReducedMotion) {
    cards.forEach((card) => {
      gsap.set(headOf(card), { opacity: 1 });
      gsap.set(bodyOf(card), { height: "auto", overflow: "visible" });
      gsap.set(itemsOf(card), { opacity: 1, y: 0 });
    });
    return;
  }

  // Le titre arrive en fondu/glissé en continuité avec les reveals de la
  // section Projets juste au-dessus (même style : opacity/y, power3.out).
  if (title) {
    gsap.from(title, {
      scrollTrigger: {
        trigger: "#competences",
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
      opacity: 0,
      y: 60,
      duration: 1,
      ease: "power3.out",
      immediateRender: false,
    });
  }

  const scrollDistance = () => "+=" + (cards.length - 1) * 45 + "%";

  // Index typographique : tous les titres restent visibles, le titre actif
  // s'allume et déploie ses compétences, les autres s'estompent.
  const DIM = { opacity: 0.28 };

  gsap.set(cards, { xPercent: 0, yPercent: 0 });
  cards.forEach((card, i) => {
    const active = i === 0;
    gsap.set(headOf(card), { opacity: active ? 1 : DIM.opacity });
    gsap.set(bodyOf(card), {
      height: active ? bodyOf(card).scrollHeight : 0,
      overflow: "hidden",
    });
    gsap.set(itemsOf(card), { opacity: active ? 1 : 0, y: active ? 0 : 16 });
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#competences",
      start: "top top",
      end: scrollDistance,
      pin: true,
      scrub: 0.3,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      snap: {
        snapTo: 1 / (cards.length - 1),
        directional: true,
        delay: 0,
        duration: { min: 0.15, max: 0.35 },
        ease: "power2.out",
      },
    },
  });

  // Transition resserrée : elle occupe ~70 % de chaque pas (de i+0.1 à i+0.8)
  cards.forEach((card, i) => {
    if (i === cards.length - 1) return;
    const next = cards[i + 1];
    const t = i + 0.1;
    tl.to(
      itemsOf(card),
      { opacity: 0, y: -10, duration: 0.15, stagger: 0.01 },
      t,
    )
      .to(
        bodyOf(card),
        {
          height: 0,
          duration: 0.3,
          ease: "power2.inOut",
          immediateRender: false,
        },
        t + 0.05,
      )
      .to(headOf(card), { opacity: DIM.opacity, duration: 0.25 }, t + 0.05)
      .to(headOf(next), { opacity: 1, duration: 0.25 }, t + 0.1)
      .to(
        bodyOf(next),
        {
          height: () => bodyOf(next).scrollHeight,
          duration: 0.3,
          ease: "power2.inOut",
          immediateRender: false,
        },
        t + 0.1,
      )
      .to(
        itemsOf(next),
        { opacity: 1, y: 0, duration: 0.2, stagger: 0.04, ease: "power2.out" },
        t + 0.3,
      );
  });
  tl.set({}, {}, cards.length - 1);

  // L'étoile tourne en continu ; comme sa rotation est scrubée, sa vitesse
  // suit naturellement celle du scroll (on scrolle vite -> elle tourne vite).
  if (hub) {
    gsap.to(hub, {
      rotation: 360 * 2,
      ease: "none",
      scrollTrigger: {
        trigger: "#competences",
        start: "top top",
        end: scrollDistance,
        scrub: 0.3,
      },
    });
  }
}

// ===== EFFET PARALLAX 3D SUR LES PROJETS =====
function initProjectParallax3D() {
  if (prefersReducedMotion) return;
  const projectItems = document.querySelectorAll(".project-item");

  projectItems.forEach((item) => {
    const visual = item.querySelector(".project-visual");
    const number = item.querySelector(".project-number");
    const content = item.querySelector(".project-content");

    if (!visual) return;

    // Effet Parallax 3D au mouvement de la souris
    item.addEventListener("mousemove", (e) => {
      const rect = item.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Calculer la position relative (de -1 à 1)
      const xPercent = (x / rect.width - 0.5) * 2;
      const yPercent = (y / rect.height - 0.5) * 2;

      // Rotation 3D basée sur la position de la souris
      const rotateY = xPercent * 8; // Max 8 degrés
      const rotateX = -yPercent * 8; // Max 8 degrés

      // Appliquer les transformations
      visual.style.transform = `
        rotateX(${rotateX}deg) 
        rotateY(${rotateY}deg) 
        translateZ(10px)
      `;

      // Effet parallax sur le numéro
      if (number) {
        number.style.transform = `
          translateZ(30px) 
          translateX(${xPercent * 10}px) 
          translateY(${yPercent * 10}px)
        `;
      }

      // Effet subtil sur le contenu
      if (content) {
        content.style.transform = `
          translateX(${xPercent * 5}px) 
          translateY(${yPercent * 5}px)
        `;
      }
    });

    // Réinitialiser au départ de la souris
    item.addEventListener("mouseleave", () => {
      visual.style.transform = "rotateX(0) rotateY(0) translateZ(0)";
      if (number) {
        number.style.transform = "translateZ(30px)";
      }
      if (content) {
        content.style.transform = "translateX(0) translateY(0)";
      }
    });
  });
}

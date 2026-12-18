
/* Header, footer, navigation, accordion and page behavior (jQuery 4). */
(function ($) {
    "use strict";

    // Static partials notify us after loading; WordPress markup is initialized on ready.
    $(document).on('site:header-loaded', function () { initHeader($('#site-header')); });
    $(document).on('site:footer-loaded', function () { initBackToTop($('#site-footer')); });

    $(function () {
        initHeader($('#site-header'));
        initBackToTop($('#site-footer'));

        // Initialize Page Functions
        initAccordion();
        initHomeSlider();

    });


    // ========================================
    // Header
    // ========================================
    function initHeader($header) {

        const $toggle = $header.find(".js-header-toggle");
        const $nav = $header.find(".js-header-nav");
        const $submenuButtons = $nav.find(".js-submenu-toggle");
        const desktopQuery = window.matchMedia("(min-width: 769px)");

        let lockedScrollY = 0;

        if (!$toggle.length || !$nav.length) return;


        // Close Submenus
        function closeSubmenus() {

            $submenuButtons
                .attr("aria-expanded", "false")
                .closest(".l-header-item-has-submenu")
                .removeClass("is-submenu-open");

        }


        // Unlock Scroll
        function unlockScroll() {

            if (!$("body").hasClass("is-menu-open")) return;

            $("html, body").removeClass("is-menu-open");

            $("body").css({
                position: "",
                top: "",
                left: "",
                right: "",
                width: ""
            });

            window.scrollTo(0, lockedScrollY);

        }


        // Set Menu
        function setMenu(open) {

            if (desktopQuery.matches) open = false;

            $toggle.attr("aria-expanded", String(open));

            $toggle.find(".js-header-toggle-label")
                .text(open ? "Close navigation" : "Open navigation");

            $nav.toggleClass("is-open", open);

            if (open) {

                lockedScrollY = window.scrollY;

                $("html, body").addClass("is-menu-open");

                $("body").css({
                    position: "fixed",
                    top: -lockedScrollY + "px",
                    left: 0,
                    right: 0,
                    width: "100%"
                });

            } else {

                unlockScroll();
                closeSubmenus();

            }

        }


        // Hamburger Toggle
        $toggle.on("click", function () {

            setMenu($(this).attr("aria-expanded") !== "true");

        });


        // Submenu Toggle
        $submenuButtons.on("click", function () {

            const $button = $(this);
            const open = $button.attr("aria-expanded") !== "true";

            $button.attr("aria-expanded", String(open));

            $button.closest(".l-header-item-has-submenu")
                .toggleClass("is-submenu-open", open);

        });


        // Close Menu When Clicking Navigation Link
        $nav.on("click", "a", function () {

            if (!desktopQuery.matches) {
                setMenu(false);
            }

        });


        // Escape Key
        $(document).on("keydown.commonHeader", function (event) {

            if (event.key !== "Escape") return;

            if ($toggle.attr("aria-expanded") === "true") {

                setMenu(false);
                $toggle.trigger("focus");

            } else {

                closeSubmenus();

            }

        });


        // Click Outside Header
        $(document).on("click.commonHeader", function (event) {

            if (!$header[0].contains(event.target)) {
                closeSubmenus();
            }

        });


        // Responsive Resize
        $(window).on("resize.commonHeader", function () {

            if (
                desktopQuery.matches &&
                $toggle.attr("aria-expanded") === "true"
            ) {
                setMenu(false);
            }

        });

    }


    // ========================================
    // Back To Top
    // ========================================
    function initBackToTop($footer) {

        const $button = $footer.find(".js-back-to-top");

        if (!$button.length) return;


        function updateVisibility() {

            $button.prop("hidden", window.scrollY < 300);

        }


        $button.on("click", function () {

            const main = document.querySelector("main");

            if (main) {

                const hadTabindex = main.hasAttribute("tabindex");

                if (!hadTabindex) {
                    main.setAttribute("tabindex", "-1");
                }

                main.focus({ preventScroll: true });

                if (!hadTabindex) {

                    main.addEventListener("blur", function () {
                        main.removeAttribute("tabindex");
                    }, { once: true });

                }

            }

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? "auto" : "smooth"
            });

        });


        window.addEventListener("scroll", updateVisibility, {
            passive: true
        });

        updateVisibility();

    }


    // ========================================
    // Home Slider (Slick)
    // ========================================
    function initHomeSlider() {

        const $slider = $(".js-slick-test").not(".slick-initialized");

        if (!$slider.length || typeof $.fn.slick !== "function") return;

        $slider.slick({

            dots: true,
            arrows: true,
            autoplay: true,
            autoplaySpeed: 3000,
            slidesToShow: 1,
            slidesToScroll: 1,
            infinite: true,

            prevArrow: '<button type="button" class="slick-prev" aria-label="Previous slide">Previous</button>',

            nextArrow: '<button type="button" class="slick-next" aria-label="Next slide">Next</button>'

        });

    }


    // ========================================
    // Accordion
    // ========================================
    function initAccordion() {

        $(document).on(
            "click.commonAccordion",
            ".js-accordion-trigger",
            function () {

                const $button = $(this);
                const targetId = $button.attr("aria-controls");

                if (!targetId) return;

                const $panel = $(document.getElementById(targetId));

                if (!$panel.length) return;

                const open = $button.attr("aria-expanded") !== "true";

                const duration = window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? 0 : 250;


                $button.attr("aria-expanded", String(open));

                $panel.stop(true, true);

                if (open) {

                    $panel.prop("hidden", false)
                        .hide()
                        .slideDown(duration);

                } else {

                    $panel.slideUp(duration, function () {

                        $(this).prop("hidden", true).css("display", "");

                    });

                }

            }
        );

    }

})(jQuery);

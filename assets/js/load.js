/* Static HTML partial loading only. Omit this file in WordPress. */
(function ($) {
    'use strict';
    const siteRoot = new URL('../../', document.currentScript.src);
    $(function () {
        function loadPart(selector, filename, eventName) {
            const $target = $(selector);
            if (!$target.length || $target.children().length) return;
            $.get(new URL(filename, siteRoot).href, function (html) {
                $target.html(html);
                $target.find('a[data-route]').each(function () {
                    const route = $(this).attr('data-route').replace(/^\/+/, '');
                    $(this).attr('href', new URL(route, siteRoot).href);
                });
                $(document).trigger(eventName);
            }).fail(function () { console.error('Failed to load ' + filename); });
        }
        loadPart('#site-header', 'inc/header.html', 'site:header-loaded');
        loadPart('#site-footer', 'inc/footer.html', 'site:footer-loaded');
    });
})(jQuery);

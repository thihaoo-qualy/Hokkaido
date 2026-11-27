/* Slick 1.8.1 still calls $.type(), which jQuery 4 removed. */
(function ($) {
    "use strict";

    if ($.type) return;

    $.type = function (value) {
        if (value === null) return "null";
        if (value === undefined) return "undefined";
        if (Array.isArray(value)) return "array";
        return Object.prototype.toString.call(value).slice(8, -1).toLowerCase();
    };
})(jQuery);

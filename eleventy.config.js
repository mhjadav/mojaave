const syntaxHighlight = require("@11ty/eleventy-plugin-syntaxhighlight");

module.exports = function (eleventyConfig) {
    eleventyConfig.addPlugin(syntaxHighlight);
    eleventyConfig.addWatchTarget("./src/sass/");
    eleventyConfig.addPassthroughCopy("src/favicon.svg");
    eleventyConfig.addPassthroughCopy("src/mahipat-jadav-cv.pdf");
    eleventyConfig.addShortcode("year", () => String(new Date().getFullYear()));
    eleventyConfig.addFilter("readableDate", (date) =>
        date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
        })
    );
    eleventyConfig.addFilter("htmlDateString", (date) =>
        date.toISOString().slice(0, 10)
    );
    eleventyConfig.addFilter("head", (array, count) => array.slice(0, count));
    return {
        markdownTemplateEngine: "njk",
        htmlTemplateEngine: "njk",
        dir: {
            input: "src",
            output: "public",
        },
    };
};

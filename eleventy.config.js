module.exports = function (eleventyConfig) {
    eleventyConfig.addWatchTarget("./src/sass/");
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

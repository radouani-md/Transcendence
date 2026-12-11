// const createNextIntlPlugin = require("next-intl/plugin");
// const withNextIntl = createNextIntlPlugin();

// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   turbopack: {
//     root: "/app",
//   },
// };

// module.exports = withNextIntl(nextConfig);


const createNextIntlPlugin = require("next-intl/plugin");

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: process.cwd(),
  },
};

module.exports = withNextIntl(nextConfig);
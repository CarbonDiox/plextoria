import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/pxcp", "/pxmcp", "/api/"],
    },
    sitemap: "https://plextoria.com/sitemap.xml",
  };
}

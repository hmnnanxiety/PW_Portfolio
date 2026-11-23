import type { MetadataRoute } from "next";
import { canIndex, siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!canIndex || !siteUrl)
    return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/dev" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// output: "export" exige declararlo: se genera una sola vez, en el build.
export const dynamic = "force-static";

/* Proyectos publicados en un subdirectorio de este dominio desde su propio
   repositorio. Los rastreadores solo leen el robots.txt de la raíz, así que
   sus sitemaps se declaran aquí. */
const PROJECT_SITEMAPS = [`${SITE_URL}/youtube-playlist-analyzer/sitemap.xml`];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: [`${SITE_URL}/sitemap.xml`, ...PROJECT_SITEMAPS],
  };
}

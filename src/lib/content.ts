import { getCollection } from "astro:content";

export async function getSitePosts(siteFolder: string) {
  return await getCollection("blog", ({ id }) => {
    // Temporariamente retorna todos os posts para debug
    return true; // id.startsWith(`${siteFolder}/`);
  });
}

export async function getSitePost(siteFolder: string, slug: string) {
  const posts = await getCollection("blog", ({ id }) => {
    return id.startsWith(`${siteFolder}/${slug}`);
  });
  return posts[0] || null;
}

export function generatePostPath(siteFolder: string, slug: string) {
  // Remove a pasta do prefixo para a URL ficar limpa
  return slug.replace(`${siteFolder}/`, "");
}

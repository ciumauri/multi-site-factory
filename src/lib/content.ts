import { getCollection } from "astro:content";

export async function getSitePosts(siteFolder: string) {
  const allPosts = await getCollection("blog");
  console.log("=== DEBUG getSitePosts ===");
  console.log("siteFolder:", siteFolder);
  console.log("allPosts count:", allPosts.length);
  console.log(
    "allPosts IDs:",
    allPosts.map((p) => p.id),
  );

  const filteredPosts = allPosts.filter((post) => {
    const id = post.id;
    const matches = id.includes(siteFolder);
    console.log(`Post ID: ${id}, contains ${siteFolder}: ${matches}`);
    return matches;
  });

  console.log("filteredPosts count:", filteredPosts.length);
  return filteredPosts;
}

export async function getSitePost(siteFolder: string, slug: string) {
  const posts = await getCollection("blog", ({ id }) => {
    return id.includes(`blog/${siteFolder}/${slug}`);
  });
  return posts[0] || null;
}

export function generatePostPath(siteFolder: string, slug: string) {
  // Remove a pasta do prefixo para a URL ficar limpa
  return slug.replace(`${siteFolder}/`, "");
}

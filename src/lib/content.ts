import { getCollection } from "astro:content";

export async function getSitePosts(siteFolder: string) {
  const allPosts = await getCollection("blog");

  return allPosts.filter((post) => {
    return post.id.includes(`blog/${siteFolder}/`) && !post.data.noindex;
  });
}

export async function getSitePost(siteFolder: string, slug: string) {
  const posts = await getCollection("blog", ({ id }) => {
    return id.includes(`blog/${siteFolder}/${slug}`);
  });
  return posts[0] || null;
}

export function generatePostPath(siteFolder: string, slug: string) {
  return slug.replace(`${siteFolder}/`, "");
}

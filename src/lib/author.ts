import type { SiteConfig } from "../sites/config";
import { absoluteUrl, getSiteOrigin, type JsonLd } from "./seo";

export interface SiteAuthor {
  name: string;
  role: string;
  bio: string;
  /** Caminho em /public, ex.: /images/finops/autor.jpg */
  image?: string;
  /** Perfis sociais (LinkedIn, etc.) */
  sameAs?: string[];
}

export interface PostAuthorOverride {
  authorName?: string;
  authorBio?: string;
}

export interface ResolvedAuthor {
  name: string;
  role: string;
  bio: string;
  image?: string;
  sameAs?: string[];
  profilePath: string;
}

export const AUTHOR_PROFILE_PATH = "/autor";

export function resolvePostAuthor(
  site: SiteConfig,
  post?: PostAuthorOverride,
): ResolvedAuthor {
  const name = post?.authorName?.trim() || site.author.name;
  const bio = post?.authorBio?.trim() || site.author.bio;

  return {
    name,
    role: site.author.role,
    bio,
    image: site.author.image,
    sameAs: site.author.sameAs,
    profilePath: AUTHOR_PROFILE_PATH,
  };
}

export function buildPersonJsonLd(
  site: SiteConfig,
  author: ResolvedAuthor,
): JsonLd {
  const origin = getSiteOrigin(site);
  const profileUrl = absoluteUrl(origin, author.profilePath);

  const node: JsonLd = {
    "@type": "Person",
    name: author.name,
    description: author.bio,
    url: profileUrl,
    jobTitle: author.role,
    worksFor: {
      "@type": "Organization",
      name: site.name,
      url: origin,
    },
  };

  if (author.image) {
    node.image = absoluteUrl(origin, author.image);
  }

  if (author.sameAs?.length) {
    node.sameAs = author.sameAs;
  }

  return node;
}

export function buildAuthorProfilePageJsonLd(
  site: SiteConfig,
  author: ResolvedAuthor,
): JsonLd {
  const origin = getSiteOrigin(site);
  const profileUrl = absoluteUrl(origin, author.profilePath);

  return {
    "@type": "ProfilePage",
    name: `Sobre ${author.name} — ${site.name}`,
    url: profileUrl,
    description: author.bio,
    mainEntity: buildPersonJsonLd(site, author),
    isPartOf: {
      "@type": "WebSite",
      name: site.name,
      url: origin,
    },
  };
}

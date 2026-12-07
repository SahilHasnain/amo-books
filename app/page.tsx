type FeedText = {
  $t: string;
};

type FeedLink = {
  href: string;
  rel?: string;
};

type FeedImage = {
  url?: string;
};

type FeedCategory = {
  term?: string;
};

type FeedAuthor = {
  name?: FeedText;
};

type FeedEntry = {
  title?: FeedText;
  content?: FeedText;
  published?: FeedText;
  category?: FeedCategory[];
  author?: FeedAuthor[];
  link?: FeedLink[];
  media$thumbnail?: FeedImage;
};

type BooksFeed = {
  feed?: {
    entry?: FeedEntry[];
    "openSearch$totalResults"?: FeedText;
  };
};

export type BookWithLanguage = Book & {
  language?: string;
};

import LibraryClient, { type Book } from "./library-client";

const FEED_URL =
  "https://books.abdemustafa.com/feeds/posts/default?alt=json";
const DAWAT_LIBRARY_URL = "https://www.dawateislami.net/bookslibrary/";

function decodeHtml(value: string) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function stripMarkup(value: string) {
  return decodeHtml(
    value
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<\/p>|<\/div>|<\/h[1-6]>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function getBook(entry: FeedEntry): BookWithLanguage | null {
  const title = entry.title?.$t?.trim();
  if (!title) return null;

  const content = entry.content?.$t ?? "";
  const links = [...content.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const imageMatch = content.match(/<img\b[^>]*src=["']([^"']+)["']/i);
  const downloadLink = links.find(([, href, label]) => {
    const value = `${href} ${stripMarkup(label)}`.toLowerCase();
    return value.includes(".pdf") || value.includes("download") || value.includes("pdf");
  });
  const pageLink = entry.link?.find((link) => link.rel === "alternate")?.href;
  const authorNames = new Set(
    entry.author
      ?.map((author) => author.name?.$t?.trim().toLowerCase())
      .filter(Boolean),
  );
  const categories = entry.category
    ?.map((category) => category.term?.trim())
    .filter((category): category is string => Boolean(category))
    .filter((category) => !authorNames.has(category.toLowerCase()));

  return {
    title,
    description: stripMarkup(content).slice(0, 180),
    category: categories?.join(", ") || "Books",
    coverUrl: imageMatch?.[1] ?? entry.media$thumbnail?.url,
    downloadUrl: downloadLink?.[1] ?? pageLink,
    publishedAt: entry.published?.$t,
    actionLabel: "PDF",
    language: "Urdu",
  };
}

async function getBooks(): Promise<Book[]> {
  try {
    const pageSize = 150;
    const firstPageUrl = `${FEED_URL}&max-results=${pageSize}&start-index=1`;
    const response = await fetch(firstPageUrl, { cache: "force-cache" });
    if (!response.ok) {
      throw new Error(`Books feed returned ${response.status}`);
    }

    const firstPage = (await response.json()) as BooksFeed;
    const totalResults = Number(firstPage.feed?.["openSearch$totalResults"]?.$t ?? 0);
    const pages = [firstPage];

    for (let startIndex = pageSize + 1; startIndex <= totalResults; startIndex += pageSize) {
      const pageResponse = await fetch(
        `${FEED_URL}&max-results=${pageSize}&start-index=${startIndex}`,
        { cache: "force-cache" },
      );
      if (!pageResponse.ok) {
        throw new Error(`Books feed page returned ${pageResponse.status}`);
      }
      pages.push((await pageResponse.json()) as BooksFeed);
    }

    return pages
      .flatMap((page) => page.feed?.entry ?? [])
      .map(getBook)
      .filter((book): book is Book => book !== null);
  } catch (error) {
    console.error("Unable to load books feed", error);
    return [];
  }
}

type DawatSearchHit = {
  _source?: {
    title?: string;
    normal_name?: string;
    description?: string;
    roman_url?: string;
    img_url?: string;
    category_name?: string;
    language?: string;
    language_code?: string;
  };
};

type DawatSearchResponse = {
  hits?: DawatSearchHit[];
  total?: {
    value?: number;
  };
};

function getDawatBookFromHit(hit: DawatSearchHit): BookWithLanguage | null {
  const source = hit._source;
  if (!source) return null;

  const title = source.title?.trim() || source.normal_name?.trim();
  if (!title) return null;

  const romanUrl = source.roman_url?.trim();
  const detailUrl = romanUrl
    ? new URL(`/bookslibrary/en/${romanUrl}`, "https://www.dawateislami.net").toString()
    : undefined;

  const categories = source.category_name
    ?.split(",")
    .map((category) => category.trim())
    .filter(Boolean);

  return {
    title: decodeHtml(title),
    description: source.description?.trim() || "Read this book online or explore its available resources.",
    category: categories?.join(", ") || "Dawat-e-Islami",
    coverUrl: source.img_url || undefined,
    downloadUrl: detailUrl,
    actionLabel: "Open",
    language: source.language?.trim() || undefined,
  };
}

async function getDawatBooks(): Promise<BookWithLanguage[]> {
  try {
    const allBooks: BookWithLanguage[] = [];
    let page = 1;
    const pageSize = 50;
    let total = 0;

    while (true) {
      const response = await fetch("https://www.dawateislami.net/searchapi/book-library/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "User-Agent": "Mozilla/5.0",
          "Origin": "https://www.dawateislami.net",
          "Referer": "https://www.dawateislami.net/bookslibrary/",
        },
        body: JSON.stringify({
          keyword: "",
          language: "",
          categories: [],
          pn: page,
          ps: pageSize,
        }),
        cache: "force-cache",
      });

      if (!response.ok) {
        throw new Error(`Dawat-e-Islami library returned ${response.status}`);
      }

      const data = (await response.json()) as DawatSearchResponse;
      const hits = data.hits ?? [];
      total = Number(data.total?.value ?? 0);

      for (const hit of hits) {
        const book = getDawatBookFromHit(hit);
        if (book) {
          allBooks.push(book);
        }
      }

      if (hits.length === 0 || allBooks.length >= total || page * pageSize >= total) {
        break;
      }

      page += 1;
      if (page > 200) break; // safety bound
    }

    return allBooks;
  } catch (error) {
    console.error("Unable to load Dawat-e-Islami books library", error);
    return [];
  }
}

export default async function Home() {
  const [books, dawatBooks] = await Promise.all([getBooks(), getDawatBooks()]);
  return <LibraryClient abdeMustafaBooks={books} dawatBooks={dawatBooks} />;
}

"use client";

import { useEffect, useState } from "react";

export type Book = {
  title: string;
  description: string;
  category: string;
  coverUrl?: string;
  downloadUrl?: string;
  publishedAt?: string;
  actionLabel?: string;
  language?: string;
};

type Library = {
  id: "abde-mustafa" | "dawat-e-islami";
  name: string;
  shortName: string;
  books: Book[];
};

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(date);
}

function BookCover({ book }: { book: Book }) {
  if (book.coverUrl) {
    return (
      <div
        className="h-44 w-full bg-[var(--cover-placeholder)] bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
        style={{ backgroundImage: `url("${book.coverUrl}")` }}
        role="img"
        aria-label={`Cover of ${book.title}`}
      />
    );
  }

  return (
    <div className="flex h-44 w-full items-center justify-center bg-[var(--cover-placeholder)] p-4 text-center">
      <span className="font-serif text-2xl font-bold text-[var(--ink)]">AMO</span>
    </div>
  );
}

function BookGrid({ books, onSelectBook }: { books: Book[]; onSelectBook: (book: Book) => void }) {
  if (books.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] px-6 py-16 text-center">
        <h2 className="font-serif text-2xl font-bold">The library is taking a moment</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Please refresh shortly to browse the latest books.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {books.map((book) => (
        <article
          className="group flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)] shadow-[0_2px_12px_var(--shadow)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_24px_var(--shadow-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber-500)]"
          key={`${book.title}-${book.publishedAt ?? ""}`}
          role="button"
          tabIndex={0}
          onClick={() => onSelectBook(book)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onSelectBook(book);
            }
          }}
          aria-label={`View details for ${book.title}`}
        >
          <div className="overflow-hidden border-b border-[var(--line)]">
            <BookCover book={book} />
          </div>
          <div className="flex flex-1 flex-col p-3">
            <span className="mb-2 inline-flex w-fit max-w-full items-center rounded-full border border-[var(--amber-border)] bg-[var(--amber-soft)] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--amber-700)]">
              {book.category}
            </span>
            <h3 className="line-clamp-2 min-h-10 font-serif text-sm font-bold leading-5">
              {book.title}
            </h3>
            {book.description && (
              <p className="mt-2 line-clamp-2 text-xs leading-4 text-[var(--muted)]">
                {book.description}
              </p>
            )}
            <div className="mt-auto flex items-center justify-between gap-2 pt-4">
              <span className="truncate text-[10px] text-[var(--muted)]">
                {formatDate(book.publishedAt)}
              </span>
              {book.downloadUrl ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--amber-500)] px-2 py-1.5 text-[11px] font-bold text-[var(--button-ink)] transition-colors group-hover:bg-[var(--amber-600)]">
                  {book.actionLabel ?? "Open"} <span aria-hidden="true">↗</span>
                </span>
              ) : (
                <span className="text-[10px] text-[var(--muted)]">Read online</span>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function BookDetailModal({
  book,
  onClose,
}: {
  book: Book | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!book) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [book, onClose]);

  if (!book) return null;

  const categories = book.category
    ? book.category
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 sm:px-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/60"
        aria-label="Close book details"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--paper)] shadow-[0_40px_80px_rgba(15,23,42,0.45)]">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-6 py-5">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {categories.map((category) => (
                <span
                  key={category}
                  className="inline-flex items-center rounded-full border border-[var(--amber-border)] bg-[var(--amber-soft)] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--amber-700)]"
                >
                  {category}
                </span>
              ))}
              {book.publishedAt && (
                <span className="text-xs text-[var(--muted)]">{formatDate(book.publishedAt)}</span>
              )}
            </div>
            <h2 id="book-detail-title" className="font-serif text-2xl font-bold sm:text-3xl">
              {book.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--line)] p-2 text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
            aria-label="Close"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="flex flex-col gap-6 sm:flex-row">
            <div className="w-full overflow-hidden rounded-xl border border-[var(--line)] sm:w-56">
              <BookCover book={book} />
            </div>
            <div className="flex flex-1 flex-col">
              <h3 className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
                Description
              </h3>
              <p className="text-sm leading-6 text-[var(--ink)] whitespace-pre-wrap">
                {book.description || "No description available for this book."}
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] px-6 py-4">
          <p className="text-sm text-[var(--muted)]">
            {book.downloadUrl ? "Open or download this book from the source." : "This book is available for reading."}
          </p>
          {book.downloadUrl ? (
            <a
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--amber-500)] px-4 py-2 text-sm font-bold text-[var(--button-ink)] transition-colors hover:bg-[var(--amber-600)]"
              href={book.downloadUrl}
              target="_blank"
              rel="noreferrer"
            >
              {book.actionLabel === "PDF" ? "Download PDF" : book.actionLabel ?? "Open Book"}{" "}
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function getAllCategories(books: Book[]): string[] {
  const categories = new Set<string>();
  for (const book of books) {
    if (!book.category) continue;
    const parts = book.category.split(",");
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed) {
        categories.add(trimmed);
      }
    }
  }
  return Array.from(categories).sort((a, b) => a.localeCompare(b));
}

function getAllLanguages(books: Book[]): string[] {
  const languages = new Set<string>();
  for (const book of books) {
    if (book.language?.trim()) {
      languages.add(book.language.trim());
    }
  }
  return Array.from(languages).sort((a, b) => a.localeCompare(b));
}

function normalizeLanguage(language?: string) {
  if (!language) return "Other";
  const value = language.trim().toLowerCase();
  if (value === "urdu") return "Urdu";
  if (value === "english") return "English";
  if (value === "arabic") return "Arabic";
  return language.trim();
}

export default function LibraryClient({
  abdeMustafaBooks,
  dawatBooks,
}: {
  abdeMustafaBooks: Book[];
  dawatBooks: Book[];
}) {
  const [activeLibrary, setActiveLibrary] = useState<Library["id"]>("abde-mustafa");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("Urdu");
  const libraries: Library[] = [
    {
      id: "abde-mustafa",
      name: "Abde Mustafa",
      shortName: "Abde Mustafa",
      books: abdeMustafaBooks,
    },
    {
      id: "dawat-e-islami",
      name: "Dawat-e-Islami",
      shortName: "Dawat-e-Islami",
      books: dawatBooks,
    },
  ];
  const active = libraries.find((library) => library.id === activeLibrary) ?? libraries[0];
  const categories = getAllCategories(active.books);
  const availableLanguages = getAllLanguages(active.books);
  if (availableLanguages.length > 0 && !availableLanguages.includes(selectedLanguage)) {
    if (availableLanguages.includes("Urdu")) {
      setSelectedLanguage("Urdu");
    } else {
      setSelectedLanguage(availableLanguages[0]);
    }
  } else if (availableLanguages.length === 0 && selectedLanguage !== "all") {
    // keep as-is
  }
  const query = searchQuery.trim().toLowerCase();
  const filteredBooks = active.books.filter((book) => {
    const matchesCategory =
      selectedCategory === "all"
        ? true
        : (() => {
            if (!book.category) return false;
            const parts = book.category.split(",").map((part) => part.trim());
            return parts.includes(selectedCategory);
          })();

    if (!matchesCategory) return false;

    if (availableLanguages.length > 0) {
      const bookLang = normalizeLanguage(book.language);
      if (bookLang !== selectedLanguage) {
        return false;
      }
    }

    if (!query) return true;

    const haystack = [book.title, book.description, book.category]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  const handleLibraryChange = (libraryId: Library["id"]) => {
    setActiveLibrary(libraryId);
    setSelectedCategory("all");
    setSearchQuery("");
    const nextBooks = libraryId === "abde-mustafa" ? abdeMustafaBooks : dawatBooks;
    const langs = getAllLanguages(nextBooks);
    if (langs.includes("Urdu")) {
      setSelectedLanguage("Urdu");
    } else if (langs.length > 0) {
      setSelectedLanguage(langs[0]);
    } else {
      setSelectedLanguage("Urdu");
    }
  };

  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-[var(--paper)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 lg:px-10">
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[var(--amber-700)]">
                <span className="h-px w-8 bg-[var(--amber-500)]" />
                Islamic Books
              </div>
              <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">
                Books Library
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)] sm:text-base">
                Explore a growing collection of Islamic books, research, and useful reading.
              </p>
            </div>
            <div className="hidden text-right sm:block">
              <p className="font-serif text-3xl font-bold text-[var(--amber-700)]">
                {active.books.length}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                Books available
              </p>
            </div>
          </div>

          <div
            className="flex w-fit rounded-lg border border-[var(--amber-border)] bg-[var(--amber-soft)] p-1"
            aria-label="Choose a books library"
            role="tablist"
          >
            {libraries.map((library) => (
              <button
                key={library.id}
                type="button"
                role="tab"
                aria-selected={activeLibrary === library.id}
                onClick={() => handleLibraryChange(library.id)}
                className={`rounded-md px-3 py-2 text-xs font-bold transition-colors sm:px-4 ${
                  activeLibrary === library.id
                    ? "bg-[var(--amber-600)] text-[var(--button-ink)] shadow-sm"
                    : "text-[var(--amber-700)] hover:bg-[var(--amber-border)]"
                }`}
              >
                {library.shortName}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:px-10">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold">{active.name}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Latest additions</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search books..."
              aria-label="Search books"
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--ink)] shadow-sm transition-colors placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--amber-500)] sm:w-64"
            />
            {availableLanguages.length > 0 && (
              <>
                <label className="text-sm text-[var(--muted)]" htmlFor="language-filter">
                  Language:
                </label>
                <select
                  id="language-filter"
                  value={selectedLanguage}
                  onChange={(event) => setSelectedLanguage(event.target.value)}
                  className="rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--ink)] shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--amber-500)]"
                >
                  {availableLanguages.map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </>
            )}
            <label className="text-sm text-[var(--muted)]" htmlFor="category-filter">
              Category:
            </label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--ink)] shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--amber-500)]"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <span className="text-sm text-[var(--muted)]">
              {filteredBooks.length} title{filteredBooks.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>
        <BookGrid books={filteredBooks} onSelectBook={setSelectedBook} />
      </section>
      <BookDetailModal book={selectedBook} onClose={() => setSelectedBook(null)} />
    </main>
  );
}

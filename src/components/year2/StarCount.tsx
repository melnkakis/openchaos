import { getStarCount } from "@/lib/github";

const number = new Intl.NumberFormat("en-US");

/** The repository's live star count, or the last collected one if GitHub doesn't answer. */
export async function StarCount({ fallback }: { fallback: number }) {
  let stars = fallback;
  try {
    stars = await getStarCount();
  } catch (error) {
    console.error("Failed to read the star count:", error);
  }
  return <span className="y2-stars">★ {number.format(stars)} stars</span>;
}

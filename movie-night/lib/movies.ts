
import "server-only";
import path from "node:path";
import { cache } from "react";
import { readFile, writeFile } from "node:fs/promises";

export type Movie = {
  id: number;
  title: string;
  year: number;
  genre: string;
  minutes: number;
};

export type Vote = {
  movieId: number;
  count: number;
};

export type VoteResults = {
  votes: Vote[];
  countedAt: string;
};

export type Review = {
  id: number;
  movieId: number;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
};

export type ReviewInput = Pick<
  Review,
  "author" | "rating" | "text"
>;

const LATENCY_MS = Number(process.env.DEMO_LATENCY_MS ?? 800);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function read<T>(file: string): Promise<T> {
  return JSON.parse(
    await readFile(path.join(process.cwd(), "data", file), "utf8")
  );
}

async function writeData<T>(file: string, data: T): Promise<void> {
  const filePath = path.join(process.cwd(), "data", file);

  await writeFile(
    filePath,
    `${JSON.stringify(data, null, 2)}\n`,
    "utf8",
  );
}

export async function getMovies(): Promise<Movie[]> {
  await wait(LATENCY_MS);
  return read<Movie[]>("movies.json");
}

export const getMovie = cache(async (id: number) => {
  await wait(LATENCY_MS);
  return (await read<Movie[]>("movies.json")).find(
    (movie) => movie.id === id
  );
});

export async function getVotes(): Promise<VoteResults> {
  await wait(LATENCY_MS);
  return {
    votes: await read<Vote[]>("votes.json"),
    countedAt: new Date().toISOString(),
  };
}

export function parseId(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

export async function addVote(movieId: number) {
  const movie = await getMovie(movieId);

  if (!movie) {
    return undefined;
  }

  const { votes } = await getVotes();

  const existingVote = votes.find(
    (vote) => vote.movieId === movieId,
  );

  if (existingVote) {
    existingVote.count += 1;
  } else {
    votes.push({ movieId, count: 1 });
  }

  await writeData("votes.json", votes);

  return votes.find((vote) => vote.movieId === movieId);
}


export async function getReviews(movieId: number): Promise<Review[]> {
  const reviews = await read<Review[]>("reviews.json");
  return reviews.filter((review) => review.movieId === movieId);
}

export async function getReview(reviewId: number): Promise<Review | undefined> {
  const reviews = await read<Review[]>("reviews.json");
  return reviews.find((review) => review.id === reviewId);
}

export async function createReview(
  movieId: number,
  input: ReviewInput,
): Promise<Review> {
  const reviews = await read<Review[]>("reviews.json");

  const review: Review = {
    id: Math.max(0, ...reviews.map((item) => item.id)) + 1,
    movieId,
    ...input,
    createdAt: new Date().toISOString(),
  };

  reviews.push(review);
  await writeData("reviews.json", reviews);

  return review;
}

export async function updateReview(
  reviewId: number,
  input: ReviewInput,
): Promise<Review | undefined> {
  const reviews = await read<Review[]>("reviews.json");
  const review = reviews.find((item) => item.id === reviewId);

  if (!review) return undefined;

  Object.assign(review, input);
  await writeData("reviews.json", reviews);

  return review;
}

export async function deleteReview(reviewId: number): Promise<boolean> {
  const reviews = await read<Review[]>("reviews.json");
  const updatedReviews = reviews.filter((item) => item.id !== reviewId);

  if (updatedReviews.length === reviews.length) return false;

  await writeData("reviews.json", updatedReviews);
  return true;
}
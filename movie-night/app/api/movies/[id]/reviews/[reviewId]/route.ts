import { NextRequest, NextResponse } from "next/server";
import {
  deleteReview,
  getMovie,
  getReview,
  parseId,
  updateReview,
} from "@/lib/movies";
import { jsonError, readJson, serverError } from "@/lib/http";
import { validateReviewInput } from "@/lib/validate";
import { revalidatePath } from "next/cache";

type RouteContext = {
  params: Promise<{ id: string; reviewId: string }>;
};

export async function PUT(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const { id, reviewId: rawReviewId } = await params;
    const movieId = parseId(id);
    const reviewId = parseId(rawReviewId);

    if (movieId === null || reviewId === null) {
      return jsonError(400, "Invalid movie or review ID");
    }

    const parsed = await readJson(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateReviewInput(parsed.body);

    if (!validation.ok) {
      return jsonError(422, "Invalid review", validation.fields);
    }

    const movie = await getMovie(movieId);
    if (!movie) return jsonError(404, "Movie not found");

    const review = await updateReview(movieId, reviewId, validation.data)

    if (!review || review.movieId !== movieId) {
      return jsonError(404, "Review not found");
    }

    revalidatePath(`/movies/${movieId}`);

    return NextResponse.json(review);
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const { id, reviewId: rawReviewId } = await params;
    const movieId = parseId(id);
    const reviewId = parseId(rawReviewId);

    if (movieId === null || reviewId === null) {
      return jsonError(400, "Invalid movie or review ID");
    }

    const movie = await getMovie(movieId);
    if (!movie) return jsonError(404, "Movie not found");

    // Check that this review belongs to this movie.
    const review = await getReview(reviewId);

    if (!review || review.movieId !== movieId) {
      return jsonError(404, "Review not found");
    }

    await deleteReview(movieId, reviewId)

    revalidatePath(`/movies/${movieId}`);

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}
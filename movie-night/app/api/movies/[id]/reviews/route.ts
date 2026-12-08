import { NextRequest, NextResponse } from "next/server";
import {
  createReview,
  getMovie,
  getReviews,
  parseId,
} from "@/lib/movies";
import { jsonError, readJson, serverError } from "@/lib/http";
import { validateReviewInput } from "@/lib/validate";
import { revalidatePath } from "next/cache";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const { id } = await params;
    const movieId = parseId(id);

    if (movieId === null) {
      return jsonError(400, "Invalid movie ID");
    }

    const movie = await getMovie(movieId);

    if (!movie) {
      return jsonError(404, "Movie not found");
    }

    return NextResponse.json(await getReviews(movieId));
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const { id } = await params;
    const movieId = parseId(id);

    if (movieId === null) {
      return jsonError(400, "Invalid movie ID");
    }

    const parsed = await readJson(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateReviewInput(parsed.body);

    if (!validation.ok) {
      return jsonError(422, "Invalid review", validation.fields);
    }

    const movie = await getMovie(movieId);

    if (!movie) {
      return jsonError(404, "Movie not found");
    }

    const review = await createReview(movieId, validation.data);

    revalidatePath(`/movies/${movieId}`);

    return NextResponse.json(review, {
      status: 201,
      headers: {
        Location: `/api/movies/${movieId}/reviews/${review.id}`,
      },
    });
  } catch (err) {
    return serverError(err);
  }
}
import { NextRequest } from "next/server";
import { addVote, getVotes } from "@/lib/movies";
import {
  jsonError,
  readJson,
  serverError,
} from "@/lib/http";
import { validateVoteInput } from "@/lib/validate";

export async function GET() {
  try {
    return Response.json(await getVotes());
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const parsed = await readJson(request);

    if (!parsed.ok) {
      return parsed.response;
    }

    const validation = validateVoteInput(parsed.body);

    if (!validation.ok) {
      return jsonError(422, "Invalid vote", validation.fields);
    }

    const vote = await addVote(validation.data.movieId);

    if (!vote) {
      return jsonError(404, "Movie not found");
    }

    return Response.json(
      {
        movieId: vote.movieId,
        count: vote.count,
      },
      { status: 201 },
    );
  } catch (err) {
    return serverError(err);
  }
}
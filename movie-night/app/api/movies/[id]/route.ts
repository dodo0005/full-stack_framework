
import { getMovie, parseId } from "@/lib/movies";
import { jsonError, serverError } from "@/lib/http";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const parsedId = parseId(id);

    if (parsedId === null) {
      return jsonError(400, "Invalid movie ID");
    }

    const movie = await getMovie(parsedId);

    if (!movie) {
      return jsonError(404, "Movie not found");
    }

    return Response.json(movie);
  } catch {
    return serverError();
  }
}

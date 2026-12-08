
import { NextRequest, NextResponse } from "next/server";
import { createSkill, readSkills } from "@/lib/skills-store";
import { apiError } from "@/lib/api-response";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const type = request.nextUrl.searchParams.get("type");

    if (type && type !== "offered" && type !== "wanted") {
      return apiError(
        400,
        "INVALID_TYPE",
        "Type must be offered or wanted."
      );
    }

    const skills = await readSkills();

    const filteredSkills = type
      ? skills.filter((skill) => skill.type === type)
      : skills;

    const publicSkills = filteredSkills.map(
      ({ id, title, description, category, type }) => ({
        id,
        title,
        description,
        category,
        type,
      })
    );

    return NextResponse.json({ skills: publicSkills });
  } catch {
    return apiError(
      500,
      "INTERNAL_ERROR",
      "Something went wrong while loading skills."
    );
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return apiError(
      400,
      "INVALID_JSON",
      "Request body must contain valid JSON."
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return apiError(
      400,
      "INVALID_BODY",
      "Request body must be a JSON object."
    );
  }

  const input = body as Record<string, unknown>;

  const title = input.title;
  const description = input.description;
  const category = input.category;
  const type = input.type;

  if (
    typeof title !== "string" ||
    typeof description !== "string" ||
    typeof category !== "string" ||
    (type !== "offered" && type !== "wanted")
  ) {
    return apiError(
      422,
      "VALIDATION_ERROR",
      "Please provide a valid title, description, category, and type."
    );
  }

  if (
    title.trim().length === 0 ||
    title.trim().length > 80 ||
    description.trim().length === 0 ||
    description.trim().length > 500 ||
    category.trim().length === 0 ||
    category.trim().length > 40
  ) {
    return apiError(
      422,
      "VALIDATION_ERROR",
      "Title, description, or category is outside the allowed length."
    );
  }

  try {
    const skill = await createSkill({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      type,
    });

    return NextResponse.json(
      {
        skill: {
          id: skill.id,
          title: skill.title,
          description: skill.description,
          category: skill.category,
          type: skill.type,
        },
      },
      { status: 201 }
    );
  } catch {
    return apiError(
      500,
      "INTERNAL_ERROR",
      "Something went wrong while creating the skill."
    );
  }
}

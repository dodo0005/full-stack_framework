
"use client";

import { useEffect, useState } from "react";

type Skill = {
  id: string;
  title: string;
  description: string;
  category: string;
  type: "offered" | "wanted";
};

type ApiError = {
  error?: {
    message?: string;
  };
};

export default function SkillsManager() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState<"offered" | "wanted">("offered");

  useEffect(() => {
    async function loadSkills() {
      try {
        const response = await fetch("/api/skills");

        if (!response.ok) {
          throw new Error("Unable to load skills.");
        }

        const data: { skills: Skill[] } = await response.json();
        setSkills(data.skills);
      } catch {
        setError("Could not load skills. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    loadSkills();
  }, []);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      const response = await fetch("/api/skills", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          category,
          type,
        }),
      });

      const data: { skill?: Skill } & ApiError =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message || "Could not create skill."
        );
      }

      if (data.skill) {
        setSkills((current) => [data.skill!, ...current]);
      }

      setTitle("");
      setDescription("");
      setCategory("");
      setType("offered");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <p role="status">Loading skills...</p>;
  }

  return (
    <section>
      <h1>Community Skills</h1>

      <form onSubmit={handleSubmit}>
        <h2>Add a skill</h2>

        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={80}
            required
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            maxLength={500}
            required
          />
        </label>

        <label>
          Category
          <input
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            maxLength={40}
            required
          />
        </label>

        <label>
          Skill type
          <select
            value={type}
            onChange={(event) =>
              setType(event.target.value as "offered" | "wanted")
            }
          >
            <option value="offered">Offered</option>
            <option value="wanted">Wanted</option>
          </select>
        </label>

        <button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Create skill"}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      <h2>Skills</h2>

      {skills.length === 0 ? (
        <p>No skills yet. Add the first one!</p>
      ) : (
        <div className="skills-grid">
          {skills.map((skill) => (
            <article className="skill-card" key={skill.id}>
              <p>{skill.category} · {skill.type}</p>
              <h3>{skill.title}</h3>
              <p>{skill.description}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

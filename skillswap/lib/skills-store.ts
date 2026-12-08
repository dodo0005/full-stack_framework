
import "server-only";

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type SkillRecord = {
  id: string;
  title: string;
  description: string;
  category: string;
  type: "offered" | "wanted";
  userId: string;
};

export type NewSkillInput = {
  title: string;
  description: string;
  category: string;
  type: "offered" | "wanted";
};

const skillsFile = path.join(
  process.cwd(),
  "data",
  "skills.json"
);

export async function readSkills(): Promise<SkillRecord[]> {
  const file = await readFile(skillsFile, "utf8");
  return JSON.parse(file) as SkillRecord[];
}

export async function createSkill(
  input: NewSkillInput
): Promise<SkillRecord> {
  const skills = await readSkills();

  const nextId = String(
    Math.max(0, ...skills.map((skill) => Number(skill.id) || 0)) + 1
  );

  const newSkill: SkillRecord = {
    id: nextId,
    ...input,
    // Demo owner for this milestone; authentication isn't implemented.
    userId: "1",
  };

  skills.push(newSkill);

  await writeFile(
    skillsFile,
    JSON.stringify(skills, null, 2) + "\n",
    "utf8"
  );

  return newSkill;
}

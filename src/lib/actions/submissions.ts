"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { saveUpload } from "@/lib/storage";
import { parseJson, toJson } from "@/lib/utils";
import type { QuestionType } from "@prisma/client";

export async function submitPractice(formData: FormData) {
  const user = await requireUser();
  const practiceId = String(formData.get("practiceId") || "");
  if (!practiceId) return;

  const practice = await prisma.practice.findUnique({ where: { id: practiceId } });
  if (!practice || !practice.isPublished) redirect("/practice");

  const files = formData
    .getAll("files")
    .filter((value): value is File => value instanceof File && value.size > 0);

  const fileIds: string[] = [];
  for (const file of files) {
    const saved = await saveUpload(file, "submission", user.id);
    fileIds.push(saved.id);
  }

  await prisma.submission.create({
    data: {
      userId: user.id,
      practiceId,
      status: "SUBMITTED",
      files: fileIds.length ? { create: fileIds.map((fileId) => ({ fileId })) } : undefined,
    },
  });

  redirect(`/practice/${practiceId}?submitted=1`);
}

function answerValues(formData: FormData, questionId: string) {
  return formData
    .getAll(`answer_${questionId}`)
    .map((value) => String(value))
    .filter(Boolean);
}

function correctOptions(type: QuestionType, correctJson: string | null, options: string[]) {
  const correct = parseJson<number | number[] | string | null>(correctJson, null);
  if (type === "SINGLE" && typeof correct === "number") return [options[correct]].filter(Boolean);
  if (type === "MULTI" && Array.isArray(correct)) {
    return correct.map((index) => options[index]).filter(Boolean);
  }
  return [];
}

export async function submitTest(formData: FormData) {
  const user = await requireUser();
  const testId = String(formData.get("testId") || "");
  if (!testId) return;

  const test = await prisma.test.findUnique({
    where: { id: testId },
    include: { questions: { orderBy: { order: "asc" } } },
  });
  if (!test || !test.isPublished || test.questions.length === 0) redirect("/control");

  const answers: Record<string, string[]> = {};
  let score = 0;
  let maxScore = 0;

  for (const question of test.questions) {
    const selected = answerValues(formData, question.id);
    answers[question.id] = selected;

    if (question.type === "SINGLE" || question.type === "MULTI") {
      const options = parseJson<string[]>(question.options, []);
      const correct = correctOptions(question.type, question.correct, options);
      maxScore += question.points;
      const same =
        selected.length === correct.length && selected.every((item) => correct.includes(item));
      if (same) score += question.points;
    }
  }

  await prisma.submission.create({
    data: {
      userId: user.id,
      testId,
      status: "SUBMITTED",
      answers: toJson(answers),
      score,
      maxScore,
    },
  });

  redirect(`/control/${testId}?submitted=1`);
}

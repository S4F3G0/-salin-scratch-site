"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireTeacher } from "@/lib/auth";
import { saveUpload } from "@/lib/storage";
import { parseJson, toJson } from "@/lib/utils";
import type { QuestionType, Role, SubmissionStatus } from "@prisma/client";

function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function intValue(value: string, fallback = 0) {
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? fallback : n;
}

function boolValue(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

async function getCourseId() {
  const existing = await prisma.course.findFirst({ orderBy: { order: "asc" } });
  if (existing) return existing.id;
  const course = await prisma.course.create({
    data: { title: "Программирование на Scratch 3.0", description: "Учебный курс" },
  });
  return course.id;
}

function refreshContent() {
  revalidatePath("/course");
  revalidatePath("/practice");
  revalidatePath("/control");
  revalidatePath("/admin/materials");
  revalidatePath("/admin/practice");
  revalidatePath("/admin/tests");
}

export async function createChapter(formData: FormData) {
  await requireTeacher();
  const title = str(formData, "title");
  if (!title) return;

  const chapter = await prisma.chapter.create({
    data: {
      courseId: await getCourseId(),
      title,
      description: str(formData, "description") || null,
      order: intValue(str(formData, "order"), 0),
    },
  });

  refreshContent();
  redirect(`/admin/chapters/${chapter.id}`);
}

export async function updateChapter(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!id || !title) return;

  await prisma.chapter.update({
    where: { id },
    data: {
      title,
      description: str(formData, "description") || null,
      order: intValue(str(formData, "order"), 0),
    },
  });

  refreshContent();
  redirect(`/admin/chapters/${id}`);
}

export async function deleteChapter(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  if (!id) return;
  await prisma.chapter.delete({ where: { id } });
  refreshContent();
  redirect("/admin/materials");
}

export async function createTopic(formData: FormData) {
  await requireTeacher();
  const chapterId = str(formData, "chapterId");
  const title = str(formData, "title");
  if (!chapterId || !title) return;

  const topic = await prisma.topic.create({
    data: {
      chapterId,
      title,
      slug: str(formData, "slug") || null,
      order: intValue(str(formData, "order"), 0),
      isPublished: boolValue(formData, "isPublished"),
    },
  });

  refreshContent();
  redirect(`/admin/topics/${topic.id}`);
}

export async function updateTopic(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!id || !title) return;

  await prisma.topic.update({
    where: { id },
    data: {
      title,
      slug: str(formData, "slug") || null,
      order: intValue(str(formData, "order"), 0),
      isPublished: boolValue(formData, "isPublished"),
    },
  });

  refreshContent();
  redirect(`/admin/topics/${id}`);
}

export async function deleteTopic(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const chapterId = str(formData, "chapterId");
  if (!id) return;
  await prisma.topic.delete({ where: { id } });
  refreshContent();
  redirect(chapterId ? `/admin/chapters/${chapterId}` : "/admin/materials");
}

export async function createBlock(formData: FormData) {
  const user = await requireTeacher();
  const topicId = str(formData, "topicId");
  const type = str(formData, "type") || "text";
  const title = str(formData, "title") || null;
  const body = str(formData, "body") || null;
  const order = intValue(str(formData, "order"), 0);
  const isPublished = boolValue(formData, "isPublished");
  const file = formData.get("file");

  if (!topicId) return;

  let mediaId: string | null = null;
  if (file instanceof File && file.size > 0 && (type === "image" || type === "video")) {
    const saved = await saveUpload(file, "topic", user.id);
    mediaId = saved.id;
  }

  await prisma.contentBlock.create({
    data: { topicId, type, title, body, mediaId, order, isPublished },
  });

  refreshContent();
  redirect(`/admin/topics/${topicId}`);
}

export async function updateBlock(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const topicId = str(formData, "topicId");
  if (!id || !topicId) return;

  await prisma.contentBlock.update({
    where: { id },
    data: {
      type: str(formData, "type") || "text",
      title: str(formData, "title") || null,
      body: str(formData, "body") || null,
      order: intValue(str(formData, "order"), 0),
      isPublished: boolValue(formData, "isPublished"),
    },
  });

  refreshContent();
  redirect(`/admin/topics/${topicId}`);
}

export async function deleteBlock(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const topicId = str(formData, "topicId");
  if (!id) return;
  await prisma.contentBlock.delete({ where: { id } });
  refreshContent();
  redirect(topicId ? `/admin/topics/${topicId}` : "/admin/materials");
}

export async function createPractice(formData: FormData) {
  await requireTeacher();
  const title = str(formData, "title");
  if (!title) return;

  const practice = await prisma.practice.create({
    data: {
      chapterId: str(formData, "chapterId") || null,
      topicId: str(formData, "topicId") || null,
      title,
      description: str(formData, "description"),
      body: str(formData, "body") || null,
      criteria: str(formData, "criteria") || null,
      order: intValue(str(formData, "order"), 0),
      isPublished: boolValue(formData, "isPublished"),
    },
  });

  refreshContent();
  redirect(`/admin/practice/${practice.id}`);
}

export async function updatePractice(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!id || !title) return;

  await prisma.practice.update({
    where: { id },
    data: {
      chapterId: str(formData, "chapterId") || null,
      topicId: str(formData, "topicId") || null,
      title,
      description: str(formData, "description"),
      body: str(formData, "body") || null,
      criteria: str(formData, "criteria") || null,
      order: intValue(str(formData, "order"), 0),
      isPublished: boolValue(formData, "isPublished"),
    },
  });

  refreshContent();
  redirect(`/admin/practice/${id}`);
}

export async function deletePractice(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  if (!id) return;
  await prisma.practice.delete({ where: { id } });
  refreshContent();
  redirect("/admin/practice");
}

export async function attachPracticeFile(formData: FormData) {
  const user = await requireTeacher();
  const practiceId = str(formData, "practiceId");
  const file = formData.get("file");
  if (!practiceId || !(file instanceof File) || file.size === 0) return;

  const saved = await saveUpload(file, "practice", user.id);
  await prisma.practiceFile.create({ data: { practiceId, fileId: saved.id } });
  refreshContent();
  redirect(`/admin/practice/${practiceId}`);
}

export async function detachPracticeFile(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const practiceId = str(formData, "practiceId");
  if (!id) return;
  await prisma.practiceFile.delete({ where: { id } });
  refreshContent();
  redirect(practiceId ? `/admin/practice/${practiceId}` : "/admin/practice");
}

export async function createTest(formData: FormData) {
  await requireTeacher();
  const title = str(formData, "title");
  if (!title) return;

  const test = await prisma.test.create({
    data: {
      chapterId: str(formData, "chapterId") || null,
      title,
      description: str(formData, "description") || null,
      order: intValue(str(formData, "order"), 0),
      isPublished: boolValue(formData, "isPublished"),
    },
  });

  refreshContent();
  redirect(`/admin/tests/${test.id}`);
}

export async function updateTest(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!id || !title) return;

  await prisma.test.update({
    where: { id },
    data: {
      chapterId: str(formData, "chapterId") || null,
      title,
      description: str(formData, "description") || null,
      order: intValue(str(formData, "order"), 0),
      isPublished: boolValue(formData, "isPublished"),
    },
  });

  refreshContent();
  redirect(`/admin/tests/${id}`);
}

export async function deleteTest(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  if (!id) return;
  await prisma.test.delete({ where: { id } });
  refreshContent();
  redirect("/admin/tests");
}

function parseOptions(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseCorrect(type: QuestionType, correctText: string, optionsCount: number) {
  if (type === "SINGLE") {
    const index = intValue(correctText, -1);
    return index >= 0 && index < optionsCount ? toJson(index) : null;
  }
  if (type === "MULTI") {
    const indices = correctText
      .split(",")
      .map((part) => Number.parseInt(part.trim(), 10))
      .filter((n) => !Number.isNaN(n) && n >= 0 && n < optionsCount);
    return indices.length ? toJson(indices) : null;
  }
  return correctText ? toJson(correctText) : null;
}

async function questionData(formData: FormData) {
  const type = (str(formData, "type") || "SINGLE") as QuestionType;
  const prompt = str(formData, "prompt");
  const options = parseOptions(str(formData, "options"));
  const correctText = str(formData, "correct");
  const points = Math.max(1, intValue(str(formData, "points"), 1));
  const order = intValue(str(formData, "order"), 0);

  return {
    type,
    prompt,
    options: options.length ? toJson(options) : null,
    correct: parseCorrect(type, correctText, options.length),
    points,
    order,
  };
}

export async function createQuestion(formData: FormData) {
  await requireTeacher();
  const testId = str(formData, "testId");
  const prompt = str(formData, "prompt");
  if (!testId || !prompt) return;

  const data = await questionData(formData);
  await prisma.question.create({ data: { testId, ...data } });
  refreshContent();
  redirect(`/admin/tests/${testId}`);
}

export async function updateQuestion(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const testId = str(formData, "testId");
  const prompt = str(formData, "prompt");
  if (!id || !testId || !prompt) return;

  const data = await questionData(formData);
  await prisma.question.update({ where: { id }, data });
  refreshContent();
  redirect(`/admin/tests/${testId}`);
}

export async function deleteQuestion(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const testId = str(formData, "testId");
  if (!id) return;
  await prisma.question.delete({ where: { id } });
  refreshContent();
  redirect(testId ? `/admin/tests/${testId}` : "/admin/tests");
}

export async function createUser(formData: FormData) {
  const actor = await requireTeacher();
  const name = str(formData, "name");
  const email = str(formData, "email");
  const password = str(formData, "password");
  const role = (str(formData, "role") || "STUDENT") as Role;
  const group = str(formData, "group") || null;

  if (!name || !email || password.length < 6) return;
  if (actor.role !== "ADMIN" && role !== "STUDENT") return;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return;

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { name, email, passwordHash, role, group } });
  revalidatePath("/admin/users");
  redirect("/admin/users");
}

export async function updateUserRole(formData: FormData) {
  const actor = await requireTeacher();
  const id = str(formData, "id");
  const role = str(formData, "role") as Role;
  if (!id || !role) return;
  if (actor.role !== "ADMIN" && role !== "STUDENT") return;

  await prisma.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin/users");
  redirect("/admin/users");
}

export async function resetUserPassword(formData: FormData) {
  const actor = await requireTeacher();
  const id = str(formData, "id");
  const password = str(formData, "password");
  if (!id || password.length < 6) return;
  if (actor.role !== "ADMIN" && id === actor.id) return;

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.update({ where: { id }, data: { passwordHash } });
  revalidatePath("/admin/users");
  redirect("/admin/users");
}

export async function deleteUser(formData: FormData) {
  const actor = await requireTeacher();
  const id = str(formData, "id");
  if (!id || actor.role !== "ADMIN" || id === actor.id) return;
  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/users");
  redirect("/admin/users");
}

export async function gradeSubmission(formData: FormData) {
  await requireTeacher();
  const id = str(formData, "id");
  const status = (str(formData, "status") || "IN_REVIEW") as SubmissionStatus;
  const grade = str(formData, "grade") ? intValue(str(formData, "grade"), 0) : null;
  const maxGrade = str(formData, "maxGrade") ? intValue(str(formData, "maxGrade"), 10) : null;
  const comment = str(formData, "comment") || null;

  if (!id) return;
  await prisma.submission.update({
    where: { id },
    data: { status, grade, maxGrade, comment },
  });

  revalidatePath("/admin/submissions");
  revalidatePath("/dashboard");
}

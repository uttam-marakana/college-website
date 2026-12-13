import { describe, it, expect } from "vitest";
import { collections, buildSchema } from "./schemas";
import { toFormValues, toPayload, linesToText, textToLines } from "./transform";
import { programs } from "../data/academics";

const bca = programs.find((p) => p.id === "bca");
const courseFields = collections.programs.fields;

describe("line lists", () => {
  it("turns text into a trimmed list and back", () => {
    expect(textToLines("  one \n\n two\n")).toEqual(["one", "two"]);
    expect(linesToText(["one", "two"])).toBe("one\ntwo");
  });
});

describe("course form round trip", () => {
  it("keeps BCA semesters, outcomes and syllabus unchanged when edited and saved", () => {
    const form = toFormValues(courseFields, bca);
    const payload = toPayload(courseFields, form);
    expect(payload.semesters).toEqual(bca.semesters);
    expect(payload.learningOutcomes).toEqual(bca.learningOutcomes);
    expect(payload.syllabus).toEqual(bca.syllabus);
  });

  it("drops entries that are completely empty", () => {
    const form = {
      ...toFormValues(courseFields, bca),
      semesters: [
        ...toFormValues(courseFields, bca).semesters,
        { id: "", name: "", subjects: "", languages: "", helpfulFor: "" },
      ],
    };
    expect(toPayload(courseFields, form).semesters).toHaveLength(
      bca.semesters.length,
    );
  });
});

describe("course validation (on form values, as the editor validates)", () => {
  const form = () => ({
    ...toFormValues(courseFields, bca),
    status: "published",
  });

  it("accepts the BCA course as it is stored", async () => {
    await expect(
      buildSchema(courseFields).validate(form()),
    ).resolves.toBeTruthy();
  });

  it("rejects a semester id that is not sem-N", async () => {
    const values = form();
    values.semesters[0].id = "semester-1";
    await expect(buildSchema(courseFields).validate(values)).rejects.toThrow(
      /Use the form sem-1/,
    );
  });

  it("rejects a syllabus link without https", async () => {
    const values = form();
    values.syllabus[0].url = "www.example.com/file.pdf";
    await expect(buildSchema(courseFields).validate(values)).rejects.toThrow(
      /https/,
    );
  });

  it("rejects a semester with no subjects", async () => {
    const values = form();
    values.semesters[0].subjects = "   ";
    await expect(buildSchema(courseFields).validate(values)).rejects.toThrow(
      /Subjects .* is required/,
    );
  });
});

describe("slides validation", () => {
  const slideFields = collections.slides.fields;
  const slide = {
    eyebrow: "Welcome",
    title: "Title",
    text: "Text",
    image: "https://x/y.jpg",
    imageAlt: "Alt",
    order: 1,
    status: "draft",
  };

  it("accepts a complete slide", async () => {
    await expect(
      buildSchema(slideFields).validate(slide),
    ).resolves.toBeTruthy();
  });

  it("requires a numeric order", async () => {
    await expect(
      buildSchema(slideFields).validate({ ...slide, order: "first" }),
    ).rejects.toThrow();
  });

  it("requires a photo", async () => {
    await expect(
      buildSchema(slideFields).validate({ ...slide, image: "" }),
    ).rejects.toThrow(/Photo/);
  });
});

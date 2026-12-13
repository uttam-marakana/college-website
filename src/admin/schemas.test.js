import { describe, it, expect } from "vitest";
import { buildSchema, collections } from "./schemas";

const base = { title: "", summary: "", body: "", status: "draft" };

describe("buildSchema", () => {
  const fields = collections.notices.fields;

  it("requires a title", async () => {
    await expect(buildSchema(fields).validate(base)).rejects.toThrow(
      /Title is required/,
    );
  });

  it("accepts a valid draft with only a title", async () => {
    await expect(
      buildSchema(fields).validate({ ...base, title: "Exam dates" }),
    ).resolves.toBeTruthy();
  });

  it("rejects an unknown status", async () => {
    await expect(
      buildSchema(fields).validate({
        ...base,
        title: "Exam dates",
        status: "archived",
      }),
    ).rejects.toThrow();
  });

  it("rejects a select value outside the allowed options", async () => {
    const docFields = collections.documents.fields;
    const values = {
      title: "Report",
      summary: "",
      category: "other",
      fileUrl: "https://x/y.pdf",
      status: "draft",
    };
    await expect(buildSchema(docFields).validate(values)).rejects.toThrow();
  });
});

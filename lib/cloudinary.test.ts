import { expect, it } from "vitest";
import { isImage, sign } from "./cloudinary";

it("accepts real image headers only", () => {
  expect(isImage(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]))).toBe(true);
  expect(isImage(new TextEncoder().encode("<svg></svg>"))).toBe(false);
});
it("signs parameters in alphabetical order", () => {
  expect(sign({ timestamp: "1", public_id: "a" }, "s")).toBe(sign({ public_id: "a", timestamp: "1" }, "s"));
  expect(sign({ public_id: "a" }, "s")).toHaveLength(40);
});

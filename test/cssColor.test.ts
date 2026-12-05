import { describe, expect, it } from "vitest";
import { cssColorToRgb, parseComputedColor } from "../src/components/scripts/cssColor";

describe("parseComputedColor", () => {
  it("reads rgb() and rgba() in comma and space syntax", () => {
    expect(parseComputedColor("rgb(92, 92, 92)")).toEqual({ color: "rgb(92, 92, 92)", alpha: 1 });
    expect(parseComputedColor("rgba(10, 20, 30, 0.5)")).toEqual({
      color: "rgb(10, 20, 30)",
      alpha: 0.5,
    });
    expect(parseComputedColor("rgb(10 20 30 / 25%)")).toEqual({
      color: "rgb(10, 20, 30)",
      alpha: 0.25,
    });
  });

  it("reads color(srgb …), what color-mix(in srgb, …) computes to", () => {
    expect(parseComputedColor("color(srgb 0.360784 0.360784 0.360784)")).toEqual({
      color: "rgb(92, 92, 92)",
      alpha: 1,
    });
    expect(parseComputedColor("color(srgb 1 0.5 0 / 0.4)")).toEqual({
      color: "rgb(255, 128, 0)",
      alpha: 0.4,
    });
  });

  it("clips out-of-gamut channels (oklch/lab inputs)", () => {
    expect(parseComputedColor("color(srgb -0.05 1.2 0.5)")).toEqual({
      color: "rgb(0, 255, 128)",
      alpha: 1,
    });
    expect(parseComputedColor("color(srgb 1e-5 0.5 1)")!.color).toBe("rgb(0, 128, 255)");
  });

  it("gives null for forms it can't read", () => {
    expect(parseComputedColor("oklch(0.5 0.1 200)")).toBeNull();
    expect(parseComputedColor("color(display-p3 1 0 0)")).toBeNull();
    expect(parseComputedColor("")).toBeNull();
  });
});

describe("cssColorToRgb", () => {
  it("gives null without a value or a document", () => {
    expect(cssColorToRgb(undefined)).toBeNull();
    expect(cssColorToRgb("")).toBeNull();
    // node test environment: no document
    expect(cssColorToRgb("red")).toBeNull();
  });
});

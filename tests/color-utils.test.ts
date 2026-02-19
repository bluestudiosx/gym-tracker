import { describe, it, expect } from "vitest";
import {
  hexToRgb,
  getColorBrightness,
  getTextColorForBackground,
  getContrastTextColor,
  lightenColor,
  darkenColor,
} from "../lib/color-utils";

describe("Color Utilities", () => {
  describe("hexToRgb", () => {
    it("converts valid hex color to RGB", () => {
      const result = hexToRgb("#FF0000");
      expect(result).toEqual({ r: 255, g: 0, b: 0 });
    });

    it("converts hex without # prefix", () => {
      const result = hexToRgb("00FF00");
      expect(result).toEqual({ r: 0, g: 255, b: 0 });
    });

    it("returns null for invalid hex", () => {
      const result = hexToRgb("GGGGGG");
      expect(result).toBeNull();
    });

    it("handles lowercase hex", () => {
      const result = hexToRgb("#0000ff");
      expect(result).toEqual({ r: 0, g: 0, b: 255 });
    });
  });

  describe("getColorBrightness", () => {
    it("returns higher brightness for white", () => {
      const whiteBrightness = getColorBrightness("#FFFFFF");
      const blackBrightness = getColorBrightness("#000000");
      expect(whiteBrightness).toBeGreaterThan(blackBrightness);
    });

    it("returns brightness between 0 and 1", () => {
      const brightness = getColorBrightness("#FF5722");
      expect(brightness).toBeGreaterThanOrEqual(0);
      expect(brightness).toBeLessThanOrEqual(1);
    });

    it("returns 1 for white", () => {
      const brightness = getColorBrightness("#FFFFFF");
      expect(brightness).toBe(1);
    });

    it("returns 0 for black", () => {
      const brightness = getColorBrightness("#000000");
      expect(brightness).toBe(0);
    });

    it("returns 0.5 for invalid color", () => {
      const brightness = getColorBrightness("INVALID");
      expect(brightness).toBe(0.5);
    });
  });

  describe("getTextColorForBackground", () => {
    it("returns dark text for light background", () => {
      const textColor = getTextColorForBackground("#FFFFFF");
      expect(textColor).toBe("#000000");
    });

    it("returns white text for dark background", () => {
      const textColor = getTextColorForBackground("#000000");
      expect(textColor).toBe("#FFFFFF");
    });

    it("returns white text for dark orange", () => {
      const textColor = getTextColorForBackground("#FF5722");
      expect(textColor).toBe("#FFFFFF");
    });

    it("returns dark text for light gray", () => {
      const textColor = getTextColorForBackground("#F5F5F5");
      expect(textColor).toBe("#000000");
    });
  });

  describe("getContrastTextColor", () => {
    it("returns white for dark colors", () => {
      const color = getContrastTextColor("#1a1a1a");
      expect(color).toBe("#FFFFFF");
    });

    it("returns black for light colors", () => {
      const color = getContrastTextColor("#EEEEEE");
      expect(color).toBe("#000000");
    });
  });

  describe("lightenColor", () => {
    it("lightens a color", () => {
      const lightened = lightenColor("#FF0000", 50);
      expect(lightened).not.toBe("#FF0000");
      // Lightened should have higher RGB values
      const original = hexToRgb("#FF0000");
      const result = hexToRgb(lightened);
      expect(result?.r).toBeGreaterThanOrEqual(original?.r || 0);
    });

    it("returns white when lightening by 100%", () => {
      const result = lightenColor("#000000", 100);
      expect(result).toBe("#FFFFFF");
    });

    it("returns same color when lightening by 0%", () => {
      const result = lightenColor("#FF5722", 0);
      expect(result).toBe("#FF5722");
    });
  });

  describe("darkenColor", () => {
    it("darkens a color", () => {
      const darkened = darkenColor("#FFFFFF", 50);
      expect(darkened).not.toBe("#FFFFFF");
      // Darkened should have lower RGB values
      const original = hexToRgb("#FFFFFF");
      const result = hexToRgb(darkened);
      expect(result?.r).toBeLessThanOrEqual(original?.r || 255);
    });

    it("returns black when darkening by 100%", () => {
      const result = darkenColor("#FFFFFF", 100);
      expect(result).toBe("#000000");
    });

    it("returns same color when darkening by 0%", () => {
      const result = darkenColor("#FF5722", 0);
      expect(result).toBe("#FF5722");
    });
  });
});

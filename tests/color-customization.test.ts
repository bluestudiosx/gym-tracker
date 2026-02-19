import { describe, it, expect } from "vitest";
import { PRIMARY_PALETTES, BACKGROUND_PALETTES, getPaletteById } from "../lib/color-palettes";

describe("Color Palettes", () => {
  it("has primary palettes defined", () => {
    expect(PRIMARY_PALETTES.length).toBeGreaterThan(0);
  });

  it("has background palettes defined", () => {
    expect(BACKGROUND_PALETTES.length).toBeGreaterThan(0);
  });

  it("all primary palettes have required fields", () => {
    for (const palette of PRIMARY_PALETTES) {
      expect(palette.id).toBeTruthy();
      expect(palette.name).toBeTruthy();
      expect(palette.primaryLight).toBeTruthy();
      expect(palette.primaryDark).toBeTruthy();
      expect(palette.backgroundLight).toBeTruthy();
      expect(palette.backgroundDark).toBeTruthy();
      // Verify hex color format
      expect(palette.primaryLight).toMatch(/^#[0-9A-F]{6}$/i);
      expect(palette.primaryDark).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });

  it("all background palettes have required fields", () => {
    for (const palette of BACKGROUND_PALETTES) {
      expect(palette.id).toBeTruthy();
      expect(palette.name).toBeTruthy();
      expect(palette.backgroundLight).toBeTruthy();
      expect(palette.backgroundDark).toBeTruthy();
      // Verify hex color format
      expect(palette.backgroundLight).toMatch(/^#[0-9A-F]{6}$/i);
      expect(palette.backgroundDark).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });

  it("has unique palette IDs within each type", () => {
    const primaryIds = PRIMARY_PALETTES.map((p) => p.id);
    const primaryUnique = new Set(primaryIds);
    expect(primaryUnique.size).toBe(primaryIds.length);

    const backgroundIds = BACKGROUND_PALETTES.map((p) => p.id);
    const backgroundUnique = new Set(backgroundIds);
    expect(backgroundUnique.size).toBe(backgroundIds.length);
  });

  it("includes default palettes", () => {
    const primaryIds = PRIMARY_PALETTES.map((p) => p.id);
    const backgroundIds = BACKGROUND_PALETTES.map((p) => p.id);
    expect(primaryIds).toContain("orange");
    expect(backgroundIds).toContain("light");
  });
});

describe("getPaletteById", () => {
  it("returns primary palette by id", () => {
    const palette = getPaletteById("orange", "primary");
    expect(palette).toBeDefined();
    expect(palette?.id).toBe("orange");
    expect(palette?.name).toBe("Orange (Default)");
  });

  it("returns background palette by id", () => {
    const palette = getPaletteById("light", "background");
    expect(palette).toBeDefined();
    expect(palette?.id).toBe("light");
    expect(palette?.name).toBe("Light (Default)");
  });

  it("returns undefined for non-existent palette", () => {
    const palette = getPaletteById("nonexistent", "primary");
    expect(palette).toBeUndefined();
  });

  it("returns different palettes for different types", () => {
    const primaryBlue = getPaletteById("blue", "primary");
    const backgroundLight = getPaletteById("light", "background");
    expect(primaryBlue).toBeDefined();
    expect(backgroundLight).toBeDefined();
  });

  it("finds all primary palettes", () => {
    for (const palette of PRIMARY_PALETTES) {
      const found = getPaletteById(palette.id, "primary");
      expect(found).toBeDefined();
      expect(found?.id).toBe(palette.id);
    }
  });

  it("finds all background palettes", () => {
    for (const palette of BACKGROUND_PALETTES) {
      const found = getPaletteById(palette.id, "background");
      expect(found).toBeDefined();
      expect(found?.id).toBe(palette.id);
    }
  });
});

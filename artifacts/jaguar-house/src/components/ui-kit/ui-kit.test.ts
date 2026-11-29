import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import {
  JAGUAR_ASSET_GALLERY,
  JAGUAR_BOTTOM_NAV_ITEMS,
  JAGUAR_ICON_PATHS,
} from "../../config/jaguarButtons.ts";

const houseDir = resolve(import.meta.dirname, "../../..");

test("every configured SVG and PNG icon in jaguarButtons.ts exists under public/assets/icons", () => {
  for (const [key, relUrl] of Object.entries(JAGUAR_ICON_PATHS.svg)) {
    assert.match(relUrl, /^\/assets\/icons\/svg\/.+\.svg$/, `svg.${key} must live in /assets/icons/svg/`);
    assert.equal(
      existsSync(resolve(houseDir, "public", relUrl.slice(1))),
      true,
      `missing SVG file on disk: public${relUrl}`,
    );
  }

  for (const [key, relUrl] of Object.entries(JAGUAR_ICON_PATHS.png)) {
    assert.match(relUrl, /^\/assets\/icons\/png\/.+\.png$/, `png.${key} must live in /assets/icons/png/`);
    assert.equal(
      existsSync(resolve(houseDir, "public", relUrl.slice(1))),
      true,
      `missing PNG file on disk: public${relUrl}`,
    );
  }

  assert.equal(JAGUAR_BOTTOM_NAV_ITEMS.length, 4, "BottomNavMenu must define 4 primary mobile items");
  assert.ok(JAGUAR_ASSET_GALLERY.length >= 8, "Asset gallery must showcase both SVG and PNG entries");
});

test("UI Kit components and /ui-showcase use semantic tokens with zero hardcoded colors", () => {
  const files = [
    "src/config/jaguarButtons.ts",
    "src/components/ui-kit/AssetIcon.tsx",
    "src/components/ui-kit/ActionButton.tsx",
    "src/components/ui-kit/QtyStepper.tsx",
    "src/components/ui-kit/FilterPillButton.tsx",
    "src/components/ui-kit/StickyCartBar.tsx",
    "src/components/ui-kit/BottomNavMenu.tsx",
    "src/app/ui-showcase/page.tsx",
  ];

  for (const relPath of files) {
    const content = readFileSync(resolve(houseDir, relPath), "utf8");
    assert.doesNotMatch(content, /#[0-9a-fA-F]{3,8}\b/, `${relPath} must not hardcode hex colors`);
    assert.doesNotMatch(content, /\brgba?\s*\(/i, `${relPath} must not hardcode rgb/rgba colors`);
    assert.doesNotMatch(content, /\bhsla?\s*\(/i, `${relPath} must not hardcode hsl/hsla colors`);
  }
});

import { expect, test, type Page } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile", width: 360, height: 800 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

test.beforeEach(async ({ page }) => {
  await mockEmptyOperationalState(page);
});

for (const viewport of VIEWPORTS) {
  test(`${viewport.name} dashboard stays within the viewport`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/?uiPreview=1");

    await expect(page.getByRole("main", { name: "Field Ops Dashboard" })).toBeVisible();
    await expect(page.getByRole("button", { name: "대시보드" })).toBeVisible();
    await expect(page.getByRole("button", { name: "CCTV" })).toBeVisible();
    await expect(page.getByRole("button", { name: "자산" })).toBeVisible();
    const device = page.getByRole("dialog", { name: "선택 기기 상세" });
    await expect(device).toBeHidden();
    await page.getByRole("button", { name: "스트리밍 2 선택" }).click();
    await expect(device).toBeVisible();
    await expect(device.getByRole("region", { name: "선택 스트림" })).toContainText("스트리밍 2");
    await expect(device).toHaveCSS("scrollbar-color", "rgba(0, 0, 0, 0) rgba(0, 0, 0, 0)");
    await device.getByRole("button", { name: "기기 상세 닫기" }).click();
    await expect(device).toBeHidden();
    await expect(page.getByRole("region", { name: "다중 스트림" })).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    const panel = page.getByRole("dialog", { name: "운용 요약" });
    await page.getByRole("button", { name: "운용 요약" }).click();
    await expect(panel).toBeVisible();
    const summaryButton = page.getByRole("button", { name: "운용 요약" });
    const count = await page.locator(".ops-fleet-count").boundingBox();
    const anchor = await summaryButton.boundingBox();
    expect(anchor!.x).toBeGreaterThanOrEqual(count!.x + count!.width - 1);
    await expect(panel.getByLabel("최근 상태")).toBeAttached();
    const bounds = await panel.boundingBox();
    expect(bounds!.y).toBeGreaterThanOrEqual(anchor!.y + anchor!.height - 1);
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();

    await page.getByRole("button", { name: "기기 목록 접기" }).click();
    await expect(page.getByRole("region", { name: "다중 스트림" })).toHaveCount(0);
    const waveform = page.getByRole("dialog", { name: "음성 파형 분석" });
    const waveformButton = page.getByRole("button", { name: "음성 파형 분석" });
    await expect(waveform).toBeHidden();
    await waveformButton.click();
    await expect(waveform.locator(".audio-waveform__body")).toBeVisible();
    await expect(device).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(waveform).toBeHidden();
    await expect(page.getByRole("button", { name: "마이크 송신" })).toBeVisible();
    await page.getByRole("button", { name: "기기 목록 펼치기" }).click();
    await expect(page.getByRole("region", { name: "다중 스트림" })).toBeVisible();
    await expect(page.locator(".audio-waveform__body")).toBeHidden();

    await page.getByRole("button", { name: "자산" }).click();
    await expect(page.getByRole("complementary", { name: "자산트리" })).toBeVisible();
    await page.getByTitle("자산트리 닫기").click();
    for (const tab of ["CCTV", "서버상태", "운영설정"]) {
      await page.getByRole("button", { name: tab, exact: true }).click();
      const assets = page.getByRole("button", { name: "자산", exact: true });
      await assets.click();
      const drawer = page.getByRole("complementary", { name: "자산트리" });
      await expect(drawer).toBeVisible();
      const position = await drawer.boundingBox();
      const button = await assets.boundingBox();
      expect(position!.y).toBeGreaterThanOrEqual(button!.y + button!.height - 1);
      expect(position!.x).toBeGreaterThanOrEqual(0);
      expect(position!.x + position!.width).toBeLessThanOrEqual(viewport.width);
      await page.keyboard.press("Escape");
      await expect(drawer).toBeHidden();
    }
  });
}

test("overview mode fits the desktop viewport without page scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/?uiPreview=1");
  await page.getByRole("combobox", { name: "대시보드 표시 방식" }).selectOption("overview");

  await expect(page.getByRole("heading", { name: "음성 파형 분석" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "스트리밍 3 선택" })).toHaveCount(0);
  const verticalOverflow = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  expect(verticalOverflow).toBeLessThanOrEqual(1);
});

async function mockEmptyOperationalState(page: Page): Promise<void> {
  await page.route("**/media-control/api/v1/streams**", (route) => route.fulfill({ json: [], status: 200 }));
  await page.route("**/api/telemetry/all**", (route) => route.fulfill({ json: [], status: 200 }));
  await page.route("**/api/v1/groups**", (route) => route.fulfill({ json: [], status: 200 }));
}

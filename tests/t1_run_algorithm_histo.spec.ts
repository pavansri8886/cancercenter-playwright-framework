import { test, expect } from '../fixtures/baseTest';
import { SlideViewerPage } from '../pages/slideViewerPage';
import slide from '../test-data/t1_run_algorithm_histo.json';

test('Gleason Score is processing or ready on the histopathology slide', async ({ fileList, page }) => {
    await fileList.openFile(slide.file_name);
    const viewer = new SlideViewerPage(page);
    const panel = await viewer.openAlgorithms();

    await panel.runIfNeeded(slide.algorithm, slide.resultLabel);

    await expect(panel.analysis(slide.resultLabel)).toBeVisible({ timeout: 15_000 });
    await expect(panel.status).toBeVisible({ timeout: 15_000 });
});

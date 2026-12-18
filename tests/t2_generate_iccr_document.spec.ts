import { test, expect } from '../fixtures/baseTest';
import { ReportGenPage } from '../pages/reportGenPage';
import report from '../test-data/t2_generate_iccr_document.json';
import { readPdf } from '../utils/readPdf';

test('ICCR PDF contains the submitted patient and lab details', async ({ fileList, page }) => {
    await fileList.navigateToMyFiles();
    const editor = new ReportGenPage(page);
    await editor.createReport(report.typeOfReport);
    await editor.fillPatientDetails(report);
    await editor.fillClinicalFindings(report.measurement);

    const download = await editor.downloadPdf();
    expect(await download.failure()).toBeNull();
    const text = await readPdf(await download.path());

    expect(text).toContain(report.typeOfReport);
    expect(text).toContain(report.GivenName);
    expect(text).toContain(report.LastName);
    expect(text).toContain(report.PatientIdentifiers);
    expect(text).toContain(report.LabNumber);
});

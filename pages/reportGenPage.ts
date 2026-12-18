import { expect, type Page } from '@playwright/test';

type PatientDetails = {
    GivenName: string;
    LastName: string;
    PatientIdentifiers: string;
    DOB: string;
    DOR: string;
    LabNumber: string;
};

export class ReportGenPage {
    constructor(private readonly page: Page) {}

    private readonly createButton = this.page.getByText('create', { exact: true });
    private readonly createMenu = this.page.getByRole('menuitem', { name: 'plus' });
    private readonly floatingButton = this.page.getByRole('button', { name: 'plus' });
    private readonly fields = this.page.getByRole('textbox');
    private readonly dates = this.page.getByRole('textbox', { name: 'Select date' });
    private readonly documentOption = this.page.getByText('document');
    private readonly auditButton = this.page.getByRole('button', { name: 'audit' });
    private readonly templateDropdown = this.page.getByRole('combobox', { name: '* Template' });
    private readonly okButton = this.page.getByRole('button', { name: 'OK' });
    private readonly measurementField = this.page.locator('input[type="text"]').nth(4);
    private readonly generatePdfButton = this.page.getByRole('button', { name: 'Generate PDF' }).first();

    private radio(name: string) {
        return this.page.getByRole('radio', { name });
    }

    async createReport(template: string) {
        // The Create menu changes with the available screen width.
        await expect(this.createButton.or(this.createMenu).or(this.floatingButton).filter({ visible: true }).first()).toBeVisible();

        if (await this.createButton.isVisible()) {
            await this.createButton.click();
            await this.documentOption.click();
        } else if (await this.createMenu.isVisible()) {
            await this.createMenu.hover();
            await this.documentOption.click();
        } else {
            await this.floatingButton.click();
            await this.auditButton.click();
        }

        await this.templateDropdown.click();
        await this.page.getByRole('option', { name: template, exact: true }).click();
        await this.okButton.click();
    }

    async fillPatientDetails(patient: PatientDetails) {
        await this.dates.nth(1).waitFor();
        await this.fields.first().fill(patient.GivenName);
        await this.fields.nth(1).fill(patient.LastName);
        await this.fields.nth(2).fill(patient.PatientIdentifiers);
        await this.dates.first().fill(patient.DOB);
        await this.dates.nth(1).fill(patient.DOR);
        await this.fields.nth(5).fill(patient.LabNumber);
    }

    async fillClinicalFindings(measurement: string) {
        // The ICCR template repeats the same answers across several questions.
        await this.radio('Information not provided').first().check();
        await this.radio('Information not provided').nth(1).check();
        await this.radio('No').nth(3).check();
        await this.radio('No').nth(5).check();
        await this.radio('Yes').nth(2).check();
        await this.radio('None').nth(1).check();
        await this.measurementField.fill(measurement);
        await this.radio('Yes').nth(4).check();
    }

    async downloadPdf() {
        const download = this.page.waitForEvent('download');
        await this.generatePdfButton.click();
        return download;
    }
}

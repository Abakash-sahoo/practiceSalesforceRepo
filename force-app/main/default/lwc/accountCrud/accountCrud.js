
import { LightningElement, wire } from 'lwc';

import { refreshApex } from '@salesforce/apex';

import { ShowToastEvent } from 'lightning/platformShowToastEvent';

import getAccounts from '@salesforce/apex/AccountController.getAccounts';
import createAccount from '@salesforce/apex/AccountController.createAccount';
import updateAccount from '@salesforce/apex/AccountController.updateAccount';
import deleteAccount from '@salesforce/apex/AccountController.deleteAccount';

export default class AccountCrud extends LightningElement {

    // VARIABLES
    accounts;
    wiredAccountsResult;

    showForm = false;
    isLoading = false;

    isEditMode = false;

    name = '';
    phone = '';
    industry = '';

    recordId;

    // DATATABLE COLUMNS
    columns = [
        {
            label: 'Account Name',
            fieldName: 'Name',
            type: 'text'
        },
        {
            label: 'Phone',
            fieldName: 'Phone',
            type: 'phone'
        },
        {
            label: 'Industry',
            fieldName: 'Industry',
            type: 'text'
        },
        {
            type: 'action',
            typeAttributes: {
                rowActions: [
                    { label: 'Edit', name: 'edit' },
                    { label: 'Delete', name: 'delete' }
                ]
            }
        }
    ];

    // INDUSTRY OPTIONS
    industryOptions = [
        { label: 'Agriculture', value: 'Agriculture' },
        { label: 'Banking', value: 'Banking' },
        { label: 'Education', value: 'Education' },
        { label: 'Finance', value: 'Finance' },
        { label: 'Healthcare', value: 'Healthcare' },
        { label: 'Technology', value: 'Technology' },
        { label: 'Manufacturing', value: 'Manufacturing' },
        { label: 'Retail', value: 'Retail' },
        { label: 'Other', value: 'Other' }
    ];

    // FORM TITLE
    get formTitle() {
        return this.isEditMode
            ? 'Edit Account'
            : 'Create Account';
    }

    // READ
    @wire(getAccounts)
    wiredAccounts(result) {

        this.wiredAccountsResult = result;

        if (result.data) {

            this.accounts = result.data;

        } else if (result.error) {

            this.showToast(
                'Error',
                this.getErrorMessage(result.error),
                'error'
            );
        }
    }

    // OPEN CREATE FORM
    handleNew() {

        this.resetForm();

        this.isEditMode = false;

        this.showForm = true;
    }

    // HANDLE INPUT CHANGES
    handleChange(event) {

        const field = event.target.dataset.field;

        this[field.toLowerCase()] = event.target.value;
    }

    // CREATE / UPDATE
    async handleSave() {

        const inputs = this.template.querySelectorAll(
            'lightning-input, lightning-combobox'
        );

        let isValid = true;

        inputs.forEach(input => {

            if (!input.reportValidity()) {
                isValid = false;
            }
        });

        if (!isValid) {
            return;
        }

        const acc = {
            Name: this.name,
            Phone: this.phone,
            Industry: this.industry
        };

        // Add record ID when updating
        if (this.isEditMode) {
            acc.Id = this.recordId;
        }

        this.isLoading = true;

        try {

            if (this.isEditMode) {

                // UPDATE
                await updateAccount({ acc });

                this.showToast(
                    'Success',
                    'Account updated successfully!',
                    'success'
                );

            } else {

                // CREATE
                await createAccount({ acc });

                this.showToast(
                    'Success',
                    'Account created successfully!',
                    'success'
                );
            }

            this.resetForm();

            await refreshApex(this.wiredAccountsResult);

        } catch (error) {

            this.showToast(
                'Error',
                this.getErrorMessage(error),
                'error'
            );

        } finally {

            this.isLoading = false;
        }
    }

    // EDIT / DELETE ROW ACTION
    async handleRowAction(event) {

        const actionName = event.detail.action.name;

        const row = event.detail.row;

        if (actionName === 'edit') {

            this.handleEdit(row);

        } else if (actionName === 'delete') {

            await this.handleDelete(row);
        }
    }

    // EDIT
    handleEdit(row) {

        this.resetForm();

        this.isEditMode = true;

        this.recordId = row.Id;

        this.name = row.Name;
        this.phone = row.Phone || '';
        this.industry = row.Industry || '';

        this.showForm = true;
    }

    // DELETE
    async handleDelete(row) {

        this.isLoading = true;

        try {

            await deleteAccount({
                accountId: row.Id
            });

            this.showToast(
                'Success',
                'Account deleted successfully!',
                'success'
            );

            await refreshApex(this.wiredAccountsResult);

        } catch (error) {

            this.showToast(
                'Error',
                this.getErrorMessage(error),
                'error'
            );

        } finally {

            this.isLoading = false;
        }
    }

    // CANCEL
    handleCancel() {

        this.resetForm();
    }

    // RESET FORM
    resetForm() {

        this.showForm = false;

        this.isEditMode = false;

        this.recordId = null;

        this.name = '';
        this.phone = '';
        this.industry = '';
    }

    // TOAST MESSAGE
    showToast(title, message, variant) {

        this.dispatchEvent(
            new ShowToastEvent({
                title: title,
                message: message,
                variant: variant
            })
        );
    }

    // ERROR MESSAGE
    getErrorMessage(error) {

        return error.body?.message ||
            error.message ||
            'Something went wrong';
    }

}

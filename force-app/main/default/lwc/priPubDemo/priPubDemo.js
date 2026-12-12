import { api, LightningElement } from 'lwc';

export default class PriPubDemo extends LightningElement {


    message='private property';
    @api recordId;
}
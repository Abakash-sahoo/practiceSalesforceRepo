import { LightningElement,wire } from 'lwc';
import getAccount from '@salesforce/apex/AccountController2.getAccounts'

export default class AccountCrud2 extends LightningElement {

    accounts;


    @wire(getAccount)
    wiredGetAccounts(result){
        if(result.data){
            this.accounts=result.data
        }else if(result.error){
            console.log(result.error);
        }
    }
}
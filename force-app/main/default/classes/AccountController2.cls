public with sharing class AccountController2 {
    public AccountController2() {}

    @AuraEnabled(cacheable=true)
    public static List<Account> getAccounts(){
        return [
            SELECT Id,Name,Phone
            FROM Account
            WITH USER_MODE
            ];

    }

    
}
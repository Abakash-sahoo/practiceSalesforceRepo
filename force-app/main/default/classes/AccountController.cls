public with sharing class AccountController {
    public AccountController() {

    }

     // READ
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccounts() {

        return [
            SELECT Id, Name, Phone, Industry
            FROM Account
            WITH USER_MODE
            ORDER BY CreatedDate DESC
        ];
    }

    // CREATE
    @AuraEnabled
    public static void createAccount(Account acc) {

        insert as user acc;
    }

    // UPDATE
    @AuraEnabled
    public static void updateAccount(Account acc) {

        update as user acc;
    }

    // DELETE
    @AuraEnabled
    public static void deleteAccount(Id accountId) {

        Account acc = new Account(
            Id = accountId
        );

        delete as user acc;
    }
}
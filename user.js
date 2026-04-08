class User {
    constructor({name, password, balance = 0, transactions = []}) {
        this.name = name;
        this.password = password;
        this.balance = balance;
        this.transactions = transactions;
    }

    deposit(amount, date) {
        // Add the transation to the history
        this.transactions.push(new Transaction(amount, Transaction.type.deposit, this.balance));
        
        // Change the balance
        this.balance += amount;

        // return true (successfully transactionated)
        return true
    }

    withdraw(amount, date) {
        // Overdraw Protections
        if(amount > this.balance) return false;

        // Add the transation to the history
        this.transactions.push(new Transaction(amount, Transaction.type.withdraw, this.balance));
        
        // Change the balance
        this.balance -= amount;

        // return true (successfully transactionated)
        return true
    }

    // Technically not implemented I just thought it'd be cool to check if account balance and transaction history checked out
    audit() {
        let runningTotal = 0;
        for(let i = 0; i < this.transactions.length; i++) {
            switch (this.transactions[i].type) {
                case Transaction.type.withdraw:
                    runningTotal -= this.transactions[i].amount
                    break;
                    
                case Transaction.type.deposit:
                    runningTotal += this.transactions[i].amount
                    break;
            }
        }

        return runningTotal == this.balance
    }
}

class Transaction {
    // transaction type ENUM
    static type = {
        deposit: "deposit",
        withdraw: "withdraw"
    };

    constructor(amount, type, balance, date) {
        this.amount = amount;
        this.type = type;
        this.date = date || new Date().toString();
        this.balance = balance;
    }
}

module.exports = {User, Transaction}
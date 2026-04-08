const fs = require("fs");
const { User } = require("./user");
const { DB } = require("./db")

const db = new DB("./db.json");

// UI for the function
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Promisify the readline question function
// This makes it easy to use in the control loop
function asyncQuestion(question) {
    return new Promise((res) => {
        rl.question(question, res);
    })
}

// picker for navigating the gui
async function picker(question, choices) {
    while(true) {
        let choice = await asyncQuestion(question);
        if(choices.includes(choice)) return choice;
        
        console.log(`Error, please select ${choices.join(", ")}`)
    }
}

main();

async function main() {
    console.log(`
\n\n\n\n\n
Welcome!
would you like to create an account or log in?
`);

    switch(await picker(`
1: Create an account
2: Login
`, ['1', '2'])) {
        case '1': return createAccount();

        case '2': return login();
    }
}

async function createAccount() {
    db.load();

    let name;
    while(true) {
        name = await asyncQuestion("Name: ");
        // check if name is taken
        if(Object.keys(db.data).includes(name)) console.log("An account with that name already exists!");
        else break;
    }
    
    // in a perfect world I'd hash the password but there's a time limit
    let password = "";
    while(true) {
        password = await asyncQuestion("Password: ");

        // Make sure the password is good
        if(password.length < 8) console.log("Password must contain atleast 8 characters");
        else if(password.includes(" ")) console.log("Password may not contain spaces");
        else if(password == password.toLowerCase()) console.log("Password must contain atleast one capitol letter");
        else break;
    }

    // add login to the database
    let user = new User({name, password});
    db.data[name] = user
    db.save();

    console.log("Account Created Successfully");
    return portal(user);
}

async function login(welcome = true) {
    db.load();

    if(welcome) console.log("Login\n");

    let user = await asyncQuestion("Username: ");
    let password = await asyncQuestion("Password: ");

    if(!(db.data[user]?.password == password.trim())) {
        console.log("Invalid Username Password Pair!");
        return login(false);
    }

    return portal(db.data[user]);
}

async function portal(dbUser, welcome = true) {
    db.load();

    // convert boring JSON object from the database into a class instance
    let user = new User(dbUser);

    
    if(welcome) console.log(`
        \n\n\n\n\n
Welcome ${user.name}!
Account Balance: $${user.balance.toFixed(2)}
What would you like to do today?
`);
    else console.log(`Account Balance: $${user.balance.toFixed(2)}`);

    switch(await picker(`
1: Withdraw Money
2: Deposit Money
3: View Transaction History
4: Change Password
5: log out
x: Delete Account 
`, ['1', '2', '3', '4', '5', 'x'])) {
        case '1': 
            if(user.balance == 0) {
                console.log("Error, Unable to withdraw if there is no money in the account");
                return portal(user, false);
            }

            var amount;
            while(true) {
                amount = await asyncQuestion("Withdraw amount: ") - 0;

                if(amount == NaN) console.log("Please enter a number");
                else break;
            }

            user.withdraw(amount);
            db.data[user.name] = user;
            db.save();
            return portal(user, false);
        
        case '2':
            var amount;
            while(true) {
                amount = await asyncQuestion("Deposit amount: ") - 0;

                if(amount == NaN) console.log("Please enter a number");
                else break;
            }

            user.deposit(amount);
            db.data[user.name] = user;
            db.save();
            return portal(user, false);
        case '3': 
            // function for helping me print pretty columns and rows in the console
            function fixLength(string, len, left = false) {
                let str = `${string}`
                while(str.length < len) {
                    if(left) str += " ";
                    else str = " " + str;
                }
                return str;
            }
            function printTable(arr2d) {
                let totals = [];
                for(let i = 0; i < arr2d.length; i ++) {
                    for(let j = 0; j < arr2d[i].length; j++) {
                        totals[j] = Math.max(totals[j], arr2d[i][j].length);
                    }
                }

                for(let i = 0; i < arr2d.length; i ++) {
                    let row = arr2d[i];
                    row = row.map((v, idx)=>fixLength(v, totals[idx]))
                    console.log(row.join(" | "));
                }
            }
            console.table([...user.transactions.map((v, i)=>{return {Type: v.type, Amount: `$${v.amount.toFixed(2)}`, Date: new Date(v.date).toLocaleDateString()}})])
            return portal(user, false);
        case '4':
            let password = "";
            while(true) {
                password = await asyncQuestion("Password: ");

                // Make sure the password is good
                if(password.length < 8) console.log("Password must contain atleast 8 characters");
                else if(password.includes(" ")) console.log("Password may not contain spaces");
                else if(password == password.toLowerCase()) console.log("Password must contain atleast one capitol letter");
                else break;
            }
            let confirmed = await asyncQuestion("Confirm New Password");
            while(true) {
                if(confirmed != password) console.log("Passwords do not match, double check or type \"exit\" to leave")
                else if(confirmed == "exit") return portal(user, false);
                else break;
            }
            
            user.password = password;
            db.data[user.name] = user;
            db.save();
            return portal(user, false);
        case '5': return main();
        case 'x':
            // Can't delete admin account
            if(user.name == "Admin") {
                console.log("Cannot delete the admin account!");
                return portal(user, false);
            }
            // Give the user a warning to avoid accidental account deletion
            console.log("Warning, this will delete your account and liquidate any withdrawn funds!\nPlease type \"DELETE\" to confirm\nto exit press ENTER.");
            if(await asyncQuestion("") == "DELETE") {
                // move any funds to admin account
                let Admin = new User(db.data.Admin);
                Admin.deposit(user.balance);
                db.data.Admin = Admin;

                // delete account from the database
                db.data[user.name] = undefined;
                db.save();

                // move to menu screen
                return main();
            } else {
                // If the user fails to type DELETE, then move them back
                return portal(user, false);
            }
    }
}
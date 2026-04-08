/**
 * Runs a Caesar Cipher given a string and a shift number
 * 
 * @param {String} str String to encrypt
 * @param {Number} num Shift number
 */
function caesarCipher(str, num) {
    // Create the alphabet array
    // Uses a string then splits it into a char array to keep it compact
    // Theoretically you could use char codes but I don't have a refrence for them
    const cipherArr = "abcdefghijklmnopqrstuvwxyz0123456789".split("");

    // Make sure the number isn't negative
    // If the number is negative it fails to map the array properly
    // Instead you can add to the offset until it is positive
    while(num < 0) num += cipherArr.length
    let result = [];
    for(let i = 0; i < str.length; i++) {
        // reserve spaces and save them from input validation
        if(str[i] === ' ') {
            result.push(" ");
            continue;
        }

        // input validation
        if(!cipherArr.includes(str[i].toLowerCase())) {
            return `invalid character "${str[i]}"`;
        }

        // add the shifted char to the array
        // this works by finding it's index in the array and adding the offset
        // mod operator to add support for wrap-around
        result.push(cipherArr[(cipherArr.indexOf(str[i].toLowerCase()) + num) % cipherArr.length])
    }

    // pack the result array into a string and return it
    return result.join('');
}

// UI for the function
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Prompt input
rl.question('Enter a string to encrypt/decrypt: ', (str) => {
    rl.question('Enter a number to shift by (can be negative to decrypt): ', (num)=>{
        // typeinstance number to a number so that it doesn't break
        console.log(caesarCipher(str, num - 0));

        // end the program after cipher is complete
        process.exit(0);
    })
});
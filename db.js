const fs = require('fs');
// Database class to keep track of user data in a file
class DB {
    constructor(path) {
        this.path = path;
    }

    load() {
        // could use fs to load but this is quicker
        this.data = require(this.path);
    }

    save() {
        fs.writeFileSync(this.path, JSON.stringify(this.data, undefined, "  "));
    }
}
module.exports = { DB }
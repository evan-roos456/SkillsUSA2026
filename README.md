# SkillsUSA 2026
## First Project
Basic encryption using a Caesar cipher. The entrypoint for this app is
<br>
~/> node project1/cipher.js
<br>
Or you could set the working directory to the folder
<br>
~/project1> node cipher.js
## Second Project
A Mini Banking system complete with a database, login screen, account system, etc. This one uses the fs library and requires the working directory to be inside of the project 2 folder like so:
<br>
~/project2> node index.js
<br>
If this is not done then the app will use the db file in the local directory and write to one in the working directory. This causes it to not save ever.

### Notes
This project is made by Robert Evan Roos for SkillsUSA 2026
<br>
The only external source used was [the nodejs readline docs](https://nodejs.org/api/readline.html) because I don't make cli's often
<br>
If I had more time I'd use express and make an actual web server but that is unrealistic in the time frame unless I do it without comments and I don't want to write horrendous uncommented code. Besides, last time I made a website with a login system it took weeks.
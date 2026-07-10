const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

const PORT = 3000;
const NOTES_FILE = path.join(__dirname, "notes.txt");
const SEPARATOR = "---------------------";

app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

function readNotes() {
    try {
        if (!fs.existsSync(NOTES_FILE)) {
            fs.writeFileSync(NOTES_FILE, "");
        }
        return fs.readFileSync(NOTES_FILE, "utf8");
    } catch (error) {
        console.log(error);
        return "";
    }
}

function saveNotes(data) {
    try {
        fs.writeFileSync(NOTES_FILE, data);
    } catch (error) {
        console.log(error);
    }
}

function appendNote(date, note) {
    try {
        const noteData = `Date: ${date}
Note: ${note}
${SEPARATOR}
`;

        fs.appendFileSync(NOTES_FILE, noteData);
        return true;
    } catch (error) {
        console.log(error);
        return false;
    }
}

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "notes.index.html"));
});

app.post("/addNote", (req, res) => {

    const { date, note } = req.body;

    if (!date || !note) {
        return res.send(`
        <h2>Please enter both Date and Note.</h2>
        <a href="/">Go Back</a>
        `);
    }

    const success = appendNote(date, note);

    if (!success) {
        return res.send(`
        <h2>Unable to save note.</h2>
        <a href="/">Go Back</a>
        `);
    }

    res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Success</title>
<style>

body{
font-family:'Segoe UI',sans-serif;
background:linear-gradient(135deg,#ffd6e8,#ffeaf4,#fff0f7);
display:flex;
justify-content:center;
align-items:center;
height:100vh;
}

.card{
background:white;
padding:40px;
border-radius:20px;
box-shadow:0 8px 25px rgba(255,105,180,.25);
text-align:center;
}

h1{
color:#d63384;
}

a{
display:inline-block;
margin-top:20px;
padding:12px 22px;
background:#ff69b4;
color:white;
text-decoration:none;
border-radius:10px;
}

</style>
</head>

<body>

<div class="card">
<h1>🎉 Note Saved Successfully</h1>
<p>Your note has been added.</p>
<a href="/">Back To Home</a>
</div>

</body>
</html>
`);
});
app.get("/notes", (req, res) => {

    const notes = readNotes();

    res.send(`
<!DOCTYPE html>
<html>
<head>

<title>All Notes</title>

<style>

body{
font-family:'Segoe UI',sans-serif;
background:linear-gradient(135deg,#ffd6e8,#ffeaf4,#fff0f7);
padding:30px;
}

.container{
max-width:850px;
margin:auto;
background:white;
padding:30px;
border-radius:20px;
box-shadow:0 8px 25px rgba(255,105,180,.25);
}

h1{
text-align:center;
color:#d63384;
margin-bottom:25px;
}

pre{
background:#fff5fa;
padding:20px;
border-radius:15px;
border:2px solid #ffc2d9;
white-space:pre-wrap;
font-size:16px;
}

form{
margin-top:25px;
}

input{
width:100%;
padding:12px;
border-radius:10px;
border:2px solid #ffc2d9;
margin-bottom:15px;
box-sizing:border-box;
}

button{
width:100%;
padding:14px;
background:#ff69b4;
color:white;
border:none;
border-radius:10px;
font-size:16px;
cursor:pointer;
}

button:hover{
background:#ff1493;
}

.back-btn{
display:inline-block;
margin-top:20px;
padding:12px 20px;
background:#ff85c2;
color:white;
text-decoration:none;
border-radius:10px;
}

</style>

</head>

<body>

<div class="container">

<h1>📖 My Notes Collection</h1>

<pre>${notes || "No Notes Available."}</pre>

<h3>Delete Note By Date</h3>

<form action="/delete" method="POST">

<input
type="date"
name="date"
required>

<button type="submit">
🗑 Delete Note
</button>

</form>

<a href="/" class="back-btn">
🏠 Back To Home
</a>

</div>

</body>

</html>
`);

});
app.post("/delete", (req, res) => {

    const deleteDate = req.body.date;

    let notes = readNotes();

    let allNotes = notes
        .split(SEPARATOR)
        .filter(note => note.trim() !== "");

    allNotes = allNotes.filter(note => {
        return !note.includes(`Date: ${deleteDate}`);
    });

    let updatedNotes = "";

    allNotes.forEach(note => {
        updatedNotes += note.trim() + "\n" + SEPARATOR + "\n";
    });

    saveNotes(updatedNotes);

    res.send(`
<!DOCTYPE html>
<html>

<head>

<title>Delete Success</title>

<style>

body{
font-family:'Segoe UI',sans-serif;
background:linear-gradient(135deg,#ffd6e8,#ffeaf4,#fff0f7);
display:flex;
justify-content:center;
align-items:center;
height:100vh;
}

.card{
background:white;
padding:40px;
border-radius:20px;
text-align:center;
box-shadow:0 8px 25px rgba(255,105,180,.25);
}

h1{
color:#ff1493;
}

p{
color:#555;
font-size:18px;
}

a{
display:inline-block;
margin-top:20px;
padding:12px 20px;
background:#ff69b4;
color:white;
text-decoration:none;
border-radius:10px;
}

a:hover{
background:#ff1493;
}

</style>

</head>

<body>

<div class="card">

<h1>🗑 Note Deleted Successfully</h1>

<p>Your selected note has been deleted.</p>

<a href="/notes">
📖 View Notes
</a>

</div>

</body>

</html>
`);

});
app.post("/filter", (req, res) => {

    const filterDate = req.body.filterDate;

    const notes = readNotes();

    const allNotes = notes
        .split(SEPARATOR)
        .filter(note => note.trim() !== "");

    let result = "";

    allNotes.forEach(note => {

        if (note.includes(`Date: ${filterDate}`)) {

            result += `
<div class="note">
<pre>${note}</pre>
</div>
`;

        }

    });

    if (result === "") {

        result = `
<h3 style="text-align:center;color:#ff1493;">
No Notes Found For This Date
</h3>
`;

    }

    res.send(`
<!DOCTYPE html>
<html>

<head>

<title>Filtered Notes</title>

<style>

body{
font-family:'Segoe UI',sans-serif;
background:linear-gradient(135deg,#ffd6e8,#ffeaf4,#fff0f7);
padding:30px;
}

.container{
max-width:850px;
margin:auto;
background:white;
padding:30px;
border-radius:20px;
box-shadow:0 8px 25px rgba(255,105,180,.25);
}

h1{
text-align:center;
color:#d63384;
margin-bottom:25px;
}

.note{
background:#fff5fa;
border:2px solid #ffc2d9;
border-radius:15px;
padding:15px;
margin-bottom:20px;
}

pre{
white-space:pre-wrap;
font-size:16px;
margin:0;
}

a{
display:inline-block;
margin-top:20px;
padding:12px 20px;
background:#ff69b4;
color:white;
text-decoration:none;
border-radius:10px;
}

a:hover{
background:#ff1493;
}

</style>

</head>

<body>

<div class="container">

<h1>🔍 Filtered Notes</h1>

${result}

<center>
<a href="/">🏠 Back To Home</a>
</center>

</div>

</body>

</html>
`);

});

app.listen(PORT, () => {
    console.log(`🚀 NoteSphere Server is running on http://localhost:${PORT}`);
});
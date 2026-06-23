const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());

let projects = [
    {
        id: 1,
        title: "Sign Language Translator",
        description: "Converts sign language gestures into text."
    },
    {
        id: 2,
        title: "Employee Tracker",
        description: "Tracks employee attendance and working hours."
    }
];

app.get("/", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Portfolio</title>
<style>
body{
    font-family:Arial,sans-serif;
    background:#f4f4f4;
    margin:0;
    padding:0;
}
header{
    background:#333;
    color:white;
    text-align:center;
    padding:20px;
}
.container{
    width:80%;
    margin:auto;
    padding:20px;
}
.card{
    background:white;
    margin:10px 0;
    padding:15px;
    border-radius:5px;
    box-shadow:0 0 5px gray;
}
button{
    background:green;
    color:white;
    border:none;
    padding:8px;
    cursor:pointer;
}
input,textarea{
    width:100%;
    margin:5px 0;
    padding:8px;
}
</style>
</head>
<body>

<header>
<h1>My Portfolio</h1>
<p>Full Stack Developer</p>
</header>

<div class="container">

<h2>About Me</h2>
<p>I am a passionate developer interested in Web Development, AI, and Database Systems.</p>

<h2>Projects</h2>
<div id="projectList"></div>

<h2>Add Project</h2>

<input type="text" id="title" placeholder="Project Title">
<textarea id="description" placeholder="Project Description"></textarea>
<button onclick="addProject()">Add</button>

</div>

<script>

async function loadProjects(){
    let response = await fetch('/projects');
    let data = await response.json();

    let output='';

    data.forEach(project=>{
        output += \`
        <div class="card">
            <h3>\${project.title}</h3>
            <p>\${project.description}</p>
        </div>
        \`;
    });

    document.getElementById("projectList").innerHTML=output;
}

async function addProject(){

    const title=document.getElementById("title").value;
    const description=document.getElementById("description").value;

    await fetch('/projects',{
        method:'POST',
        headers:{
            'Content-Type':'application/json'
        },
        body:JSON.stringify({
            title:title,
            description:description
        })
    });

    document.getElementById("title").value="";
    document.getElementById("description").value="";

    loadProjects();
}

loadProjects();

</script>

</body>
</html>
`);
});

app.get("/projects", (req, res) => {
    res.json(projects);
});

app.post("/projects", (req, res) => {

    const project = {
        id: projects.length + 1,
        title: req.body.title,
        description: req.body.description
    };

    projects.push(project);

    res.json({
        message: "Project Added",
        project: project
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
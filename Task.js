const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 3000;
const SECRET = "taskmanagersecret";

app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/taskmanager");

const UserSchema = new mongoose.Schema({
    username: String,
    password: String
});

const TaskSchema = new mongoose.Schema({
    userId: String,
    title: String,
    description: String,
    status: String
});

const User = mongoose.model("User", UserSchema);
const Task = mongoose.model("Task", TaskSchema);

function auth(req, res, next) {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({ message: "Login Required" });
    }

    try {
        req.user = jwt.verify(token, SECRET);
        next();
    } catch {
        res.status(401).json({ message: "Invalid Token" });
    }
}

app.post("/register", async (req, res) => {

    const { username, password } = req.body;

    const exists = await User.findOne({ username });

    if (exists) {
        return res.json({ message: "User Already Exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    await User.create({
        username,
        password: hash
    });

    res.json({ message: "Registered Successfully" });
});

app.post("/login", async (req, res) => {

    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) {
        return res.json({ message: "User Not Found" });
    }

    const ok = await bcrypt.compare(password, user.password);

    if (!ok) {
        return res.json({ message: "Wrong Password" });
    }

    const token = jwt.sign(
        { id: user._id },
        SECRET
    );

    res.json({ token });
});

app.get("/tasks", auth, async (req, res) => {

    const tasks = await Task.find({
        userId: req.user.id
    });

    res.json(tasks);
});

app.post("/tasks", auth, async (req, res) => {

    const task = await Task.create({
        userId: req.user.id,
        title: req.body.title,
        description: req.body.description,
        status: "Pending"
    });

    res.json(task);
});

app.put("/tasks/:id", auth, async (req, res) => {

    const task = await Task.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );

    res.json(task);
});

app.delete("/tasks/:id", auth, async (req, res) => {

    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: "Deleted" });
});

app.get("/", (req, res) => {
res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Task Manager</title>

<style>
body{
font-family:Arial;
background:#f2f2f2;
margin:0;
padding:0;
}

.container{
width:90%;
max-width:700px;
margin:auto;
padding:20px;
}

.card{
background:white;
padding:15px;
margin-top:10px;
border-radius:8px;
box-shadow:0 0 5px gray;
}

input{
width:100%;
padding:10px;
margin:5px 0;
}

button{
padding:10px;
margin:5px;
cursor:pointer;
}

.task{
background:#fff;
padding:10px;
margin-top:10px;
border-radius:5px;
}
</style>

</head>

<body>

<div class="container">

<h1>Task Management Application</h1>

<div class="card">

<h2>Register</h2>

<input id="ruser" placeholder="Username">

<input id="rpass" type="password" placeholder="Password">

<button onclick="registerUser()">
Register
</button>

</div>

<div class="card">

<h2>Login</h2>

<input id="luser" placeholder="Username">

<input id="lpass" type="password" placeholder="Password">

<button onclick="loginUser()">
Login
</button>

</div>

<div class="card">

<h2>Create Task</h2>

<input id="title" placeholder="Task Title">

<input id="desc" placeholder="Task Description">

<button onclick="addTask()">
Add Task
</button>

</div>

<div class="card">

<h2>My Tasks</h2>

<div id="tasks"></div>

</div>

</div>

<script>

let token="";

async function registerUser(){

const username=
document.getElementById("ruser").value;

const password=
document.getElementById("rpass").value;

const res=await fetch("/register",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
username,
password
})
});

const data=await res.json();

alert(data.message);
}

async function loginUser(){

const username=
document.getElementById("luser").value;

const password=
document.getElementById("lpass").value;

const res=await fetch("/login",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
username,
password
})
});

const data=await res.json();

if(data.token){
token=data.token;
alert("Login Success");
loadTasks();
}
else{
alert(data.message);
}
}

async function addTask(){

const title=
document.getElementById("title").value;

const description=
document.getElementById("desc").value;

await fetch("/tasks",{
method:"POST",
headers:{
"Content-Type":"application/json",
Authorization:token
},
body:JSON.stringify({
title,
description
})
});

loadTasks();
}

async function loadTasks(){

const res=await fetch("/tasks",{
headers:{
Authorization:token
}
});

const tasks=await res.json();

let output="";

tasks.forEach(t=>{

output+=\`
<div class="task">

<h3>\${t.title}</h3>

<p>\${t.description}</p>

<p>Status: \${t.status}</p>

<button onclick="completeTask('\${t._id}')">
Complete
</button>

<button onclick="deleteTask('\${t._id}')">
Delete
</button>

</div>
\`;
});

document.getElementById("tasks").innerHTML=
output;
}

async function completeTask(id){

await fetch("/tasks/"+id,{
method:"PUT",
headers:{
"Content-Type":"application/json",
Authorization:token
},
body:JSON.stringify({
status:"Completed"
})
});

loadTasks();
}

async function deleteTask(id){

await fetch("/tasks/"+id,{
method:"DELETE",
headers:{
Authorization:token
}
});

loadTasks();
}

</script>

</body>
</html>
`);
});

app.listen(PORT, () => {
    console.log(
        "Server Running at http://localhost:" + PORT
    );
});
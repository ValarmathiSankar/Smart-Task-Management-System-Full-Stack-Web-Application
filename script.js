const API = "http://localhost:5000";

function register(){
    fetch(`${API}/register`,{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
            name:document.getElementById("name").value,
            email:document.getElementById("email").value,
            password:document.getElementById("password").value
        })
    })
    .then(res=>res.json())
    .then(data=>alert(data.message));
}

function login(){
    fetch(`${API}/login`,{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
            email:document.getElementById("loginEmail").value,
            password:document.getElementById("loginPassword").value
        })
    })
    .then(res=>res.json())
    .then(data=>{
        localStorage.setItem("token",data.token);
        window.location.href="dashboard.html";
    });
}

function addTask(){
    fetch(`${API}/tasks`,{
        method:"POST",
        headers:{
            "Content-Type":"application/json",
            "Authorization":localStorage.getItem("token")
        },
        body:JSON.stringify({
            title:document.getElementById("title").value,
            description:document.getElementById("description").value
        })
    }).then(()=>loadTasks());
}

function loadTasks(){
    fetch(`${API}/tasks`,{
        headers:{"Authorization":localStorage.getItem("token")}
    })
    .then(res=>res.json())
    .then(tasks=>{
        const list=document.getElementById("taskList");
        list.innerHTML="";
        tasks.forEach(task=>{
            list.innerHTML+=`
            <li>
                ${task.title} - ${task.status}
                <button onclick="completeTask(${task.id})">Complete</button>
                <button onclick="deleteTask(${task.id})">Delete</button>
            </li>`;
        });
    });
}

function completeTask(id){
    fetch(`${API}/tasks/${id}`,{
        method:"PUT",
        headers:{
            "Content-Type":"application/json",
            "Authorization":localStorage.getItem("token")
        },
        body:JSON.stringify({status:"Completed"})
    }).then(()=>loadTasks());
}

function deleteTask(id){
    fetch(`${API}/tasks/${id}`,{
        method:"DELETE",
        headers:{"Authorization":localStorage.getItem("token")}
    }).then(()=>loadTasks());
}

function logout(){
    localStorage.removeItem("token");
    window.location.href="index.html";
}
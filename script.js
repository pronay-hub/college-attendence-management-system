let form = document.querySelector("form");

form.addEventListener("submit", function(event) {

    event.preventDefault();

    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;
    let role = document.getElementById("role").value;

    if (
        username === "pronay09@gmail.com" &&
        password === "1234" &&
        role === "student"
    ) {
        window.location.href = "student.html";
    }

    else if (
        username === "teacher@gmail.com" &&
        password === "1234" &&
        role === "Teacher"
    ) {
        window.location.href = "teacher.html";
    }

    else if (
        username === "admin@gmail.com" &&
        password === "1234" &&
        role === "admin"
    ) {
        window.location.href = "admin.html";
    }

    else {
        alert("Invalid username, password or role!");
    }

});
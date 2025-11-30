let supabase_url ="https://sgyvxblwmkzzdnbgoeaj.supabase.com"
let supabase_key ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNneXZ4Ymx3bWt6emRuYmdvZWFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAxOTkyOTUsImV4cCI6MjA3NTc3NTI5NX0.NvriKPBBFmmMulx_81kwBN264x6nVpygkVMLt3PyVU8"

const {createClient} =supabase;

const client = createClient(supabase_url,supabase_key)
console.log(createClient,client);
let questions = [];
let timerInterval;
let timeLeft = 600; // 10 mins

// ------------------ ADMIN LOGIN ------------------
function adminLogin() {
    let user = document.getElementById("adminUser").value;
    let pass = document.getElementById("adminPass").value;

    if (user === "ramin" && pass === "123") {
        document.getElementById("adminLogin").classList.add("hidden");
        document.getElementById("adminPanel").classList.remove("hidden");
    } else {
        alert("Wrong credentials");
    }
}

// ------------------ ADD QUESTIONS ------------------
function addQuestion() {
    let q = document.getElementById("questionText").value;
    let type = document.getElementById("questionType").value;
    let opts = document.getElementById("options").value.split(",");
    let correct = document.getElementById("correctAnswer").value;
    let failMsg = document.getElementById("failResponse").value;

    if (q === "") return alert("Enter question");

    questions.push({
        q, type, opts, correct, failMsg
    });

    document.getElementById("questionList").innerHTML += `<li>${q}</li>`;
}

// ------------------ SWITCH TO USER MODE ------------------
function startUserMode() {
    document.getElementById("adminPanel").classList.add("hidden");
    document.getElementById("userStart").classList.remove("hidden");
}

// ------------------ USER STARTS SURVEY ------------------
function startSurvey() {
    let name = document.getElementById("userName").value;
    let email = document.getElementById("userEmail").value;

    if (!name || !email) return alert("Enter name and email");

    document.getElementById("userStart").classList.add("hidden");
    document.getElementById("surveyPage").classList.remove("hidden");

    loadSurvey();
    startTimer();
}

// ------------------ DISPLAY SURVEY ------------------
function loadSurvey() {
    let form = document.getElementById("surveyForm");
    form.innerHTML = "";

    questions.forEach((item, index) => {
        let html = `<p><b>${index + 1}. ${item.q}</b></p>`;

        if (item.type === "multiple") {
            item.opts.forEach(op => {
                html += `<label><input type="radio" name="q${index}" value="${op}"> ${op}</label><br>`;
            });
        }

        if (item.type === "single") {
            html += `
                <label><input type="radio" name="q${index}" value="True"> True</label><br>
                <label><input type="radio" name="q${index}" value="False"> False</label><br>
            `;
        }

        if (item.type === "data") {
            html += `<input type="text" name="q${index}" placeholder="Your answer">`;
        }

        html += `<textarea name="c${index}" placeholder="Your comment..."></textarea><hr>`;

        form.innerHTML += html;
    });
}

// ------------------ TIMER ------------------
function startTimer() {
    timerInterval = setInterval(() => {
        let minutes = Math.floor(timeLeft / 60);
        let seconds = timeLeft % 60;

        document.getElementById("timer").innerText =
            `Time Left: ${minutes}:${seconds < 10 ? "0" + seconds : seconds}`;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            submitSurvey();
        }

        timeLeft--;
    }, 1000);
}

// ------------------ SUBMIT SURVEY ------------------
function submitSurvey() {
    clearInterval(timerInterval);

    let score = 0;
    let fails = [];

    questions.forEach((q, index) => {
        let ans = document.querySelector(`input[name="q${index}"]:checked`)?.value 
                  || document.querySelector(`input[name="q${index}"]`)?.value;

        if (q.type !== "data") {
            if (ans === q.correct) score++;
            else if (q.failMsg) fails.push(q.failMsg);
        }
    });

    let total = questions.filter(q => q.type !== "data").length;
    let passed = score >= total / 2;

    document.getElementById("surveyPage").classList.add("hidden");
    document.getElementById("resultPage").classList.remove("hidden");

    document.getElementById("resultText").innerHTML =
        `Score: ${score}/${total}<br>
         Result: <b style="color:${passed ? 'green':'red'}">${passed ? "PASS" : "FAIL"}</b><br>
         ${fails.length ? "<br><b>Fail Messages:</b><br>" + fails.join("<br>") : ""}`;
}
function saveQuestion() {
    alert("Question saved (demo)");
}
// Example data (this will later come from LocalStorage / backend)
const surveyData = [
    {
        question: "Do you have the following symptoms?",
        options: [
            { text: "Difficulty breathing", submitted: "No", comment: "" },
            { text: "Recent cough with chest pain", submitted: "No", comment: "" },
            { text: "Fever ( ≥ 38 °C ) or flu-like chills", submitted: "No", comment: "" },
            { text: "Sudden loss of smell or taste", submitted: "Yes", comment: "" },
            { text: "None of these symptoms", submitted: "No", comment: "" }
        ]
    },
    {
        question: "Do you have the following symptoms?",
        options: [
            { text: "Intense and unusual fatigue", submitted: "No", comment: "" },
            { text: "Unusual muscle pain", submitted: "No", comment: "" },
            { text: "Unusual headache", submitted: "Yes", comment: "" },
            { text: "Significant loss of appetite", submitted: "No", comment: "" },
            { text: "Nausea or vomiting (≥ 12 hours)", submitted: "No", comment: "" },
            { text: "Unusual sore throat", submitted: "No", comment: "" },
            { text: "None of these symptoms", submitted: "No", comment: "" }
        ]
    },
    {
        question: "Have you travelled outside the country in the past 14 days?",
        options: [
            { text: "Answer", submitted: "Yes", comment: "" }
        ]
    },
    {
        question: "Have you been in close physical contact with someone with Covid-19?",
        options: [
            { text: "Answer", submitted: "No", comment: "" }
        ]
    }
];

// Rendering function
function loadSurveyDetail() {
    const container = document.getElementById("surveyDetail");

    surveyData.forEach((block, index) => {

        let html = `
        <div class="question-block">
            <div class="question-header">
                ${index + 1}. ${block.question}
            </div>

            <table class="table">
                <thead>
                    <tr>
                        <th class="option">Options</th>
                        <th class="answer">Answer Submitted</th>
                        <th class="comment">Comments</th>
                    </tr>
                </thead>
                <tbody>
        `;

        block.options.forEach(op => {
            html += `
                <tr>
                    <td>${op.text}</td>
                    <td>${op.submitted}</td>
                    <td>${op.comment || ""}</td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        </div>
        `;

        container.innerHTML += html;
    });
}

loadSurveyDetail();
function signup() {
    const user = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const pass = document.getElementById("password").value;
    const confirmPass = document.getElementById("confirmPassword").value;
    const msg = document.getElementById("msg");

    // Validation
    if (!user || !email || !pass || !confirmPass) {
        msg.style.color = "red";
        msg.innerHTML = "All fields are required.";
        return;
    }

    if (pass !== confirmPass) {
        msg.style.color = "red";
        msg.innerHTML = "Passwords do not match.";
        return;
    }

    if (pass.length < 6) {
        msg.style.color = "red";
        msg.innerHTML = "Password must be at least 6 characters.";
        return;
    }

    // Fetch existing users from LocalStorage
    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Check if username or email already exists
    let exists = users.some(u => u.username === user || u.email === email);

    if (exists) {
        msg.style.color = "red";
        msg.innerHTML = "User already exists.";
        return;
    }

    // Save new user
    users.push({ username: user, email: email, password: pass });
    localStorage.setItem("users", JSON.stringify(users));

    msg.style.color = "green";
    msg.innerHTML = "Account created successfully! Redirecting...";

    // Redirect to login page
    setTimeout(() => {
        window.location.href = "login.html";
    }, 1200);
}
function login() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;
    const msg = document.getElementById("msg");

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let found = users.find(u => u.username === user && u.password === pass);

    if (found) {
        msg.style.color = "green";
        msg.innerHTML = "Login successful!";
        setTimeout(() => window.location.href = "index.html", 1000);
    } else {
        msg.style.color = "red";
        msg.innerHTML = "Invalid username or password.";
    }
}
function signup() {
    const user = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const pass = document.getElementById("password").value;
    const confirmPass = document.getElementById("confirmPassword").value;
    const role = document.getElementById("role").value;
    const msg = document.getElementById("msg");

    if (!user || !email || !pass || !confirmPass) {
        msg.style.color = "red";
        msg.innerHTML = "All fields are required.";
        return;
    }

    if (pass !== confirmPass) {
        msg.style.color = "red";
        msg.innerHTML = "Passwords do not match.";
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let exists = users.some(u => u.username === user || u.email === email);

    if (exists) {
        msg.style.color = "red";
        msg.innerHTML = "User already exists.";
        return;
    }

    // Save user
    users.push({
        username: user,
        email: email,
        password: pass,
        role: role
    });

    localStorage.setItem("users", JSON.stringify(users));

    msg.style.color = "green";
    msg.innerHTML = "Account created successfully!";

    setTimeout(() => window.location.href = "login.html", 1000);
}
function login() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;
    const msg = document.getElementById("msg");

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let found = users.find(u => u.username === user && u.password === pass);

    if (!found) {
        msg.style.color = "red";
        msg.innerHTML = "Invalid username or password.";
        return;
    }

    // Save logged-in user session
    localStorage.setItem("loggedUser", JSON.stringify(found));

    msg.style.color = "green";
    msg.innerHTML = "Login successful! Redirecting...";

    // Redirect by role
    setTimeout(() => {
        if (found.role === "admin") {
            window.location.href = "admin-dashboard.html";
        } else {
            window.location.href = "worker-dashboard.html";
        }
    }, 1000);
}
const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));

if (!loggedUser) {
    window.location.href = "login.html";
}

if (loggedUser.role !== "admin") {
    alert("Access Denied! Admins only.");
    window.location.href = "worker-dashboard.html";
}
<button onclick="logout()">Logout</button>

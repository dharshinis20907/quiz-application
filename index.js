// ======================
// STATE
// ======================

let users = JSON.parse(sessionStorage.getItem('users') || '[]');

let currentUser =
  JSON.parse(sessionStorage.getItem('currentUser')) || null;

let questions = [];
let qIndex = 0;
let score = 0;
let timer = null;
let timeLeft = 20;

// ======================
// QUESTIONS
// ======================

const webQs = [
  {
    q:"What does REST stand for?",
    opts:[
      "Representational State Transfer",
      "Remote Service Tool",
      "Rapid Server Transfer",
      "Random Service Test"
    ],
    ans:"Representational State Transfer"
  },

  {
    q:"Which method retrieves data?",
    opts:["POST","GET","DELETE","PUT"],
    ans:"GET"
  }
];

const dsaQs = [
  {
    q:"Binary Search complexity?",
    opts:["O(n)","O(log n)","O(n²)","O(1)"],
    ans:"O(log n)"
  },

  {
    q:"Which structure uses LIFO?",
    opts:["Queue","Tree","Stack","Graph"],
    ans:"Stack"
  }
];

// ======================
// PAGE
// ======================

function showPage(id){

  if(['home','quiz','result'].includes(id) && !currentUser){

    showToast("Please sign in first");
    id = 'signin';
  }

  document.querySelectorAll('.page')
    .forEach(p => p.classList.remove('active'));

  document.getElementById('p-' + id)
    .classList.add('active');
}

// ======================
// AUTH
// ======================

function doSignUp(){

  const name =
    document.getElementById('su-name').value.trim();

  const email =
    document.getElementById('su-email').value.trim();

  const pass =
    document.getElementById('su-pass').value;

  const msg =
    document.getElementById('su-msg');

  if(!name || !email || !pass){

    showMsg(msg,'Please fill all fields');
    return;
  }

  if(users.find(u => u.email === email)){

    showMsg(msg,'Email already exists');
    return;
  }

  const user = {name,email,pass};

  users.push(user);

  sessionStorage.setItem('users',JSON.stringify(users));

  loginUser(user);
}

function doSignIn(){

  const email =
    document.getElementById('si-email').value.trim();

  const pass =
    document.getElementById('si-pass').value;

  const msg =
    document.getElementById('si-msg');

  const found =
    users.find(u => u.email === email && u.pass === pass);

  if(!found){

    showMsg(msg,'Invalid credentials');
    return;
  }

  loginUser(found);
}

function loginUser(user){

  currentUser = user;

  sessionStorage.setItem(
    'currentUser',
    JSON.stringify(user)
  );

  document.getElementById('navUser').innerText =
    '👤 ' + user.name;

  document.getElementById('navUser').style.display =
    'inline';

  document.getElementById('navSignout').style.display =
    'inline';

  document.getElementById('navSignin').style.display =
    'none';

  showPage('home');
}

function signOut(){

  currentUser = null;

  sessionStorage.removeItem('currentUser');

  document.getElementById('navUser').style.display =
    'none';

  document.getElementById('navSignout').style.display =
    'none';

  document.getElementById('navSignin').style.display =
    'inline';

  showPage('signin');
}

// ======================
// QUIZ
// ======================

function startQuiz(subject){

  questions =
    subject === 'web' ? webQs : dsaQs;

  qIndex = 0;
  score = 0;

  document.getElementById('quizTitle').innerText =
    subject === 'web'
      ? '🌐 Web Quiz'
      : '🧩 DSA Quiz';

  showPage('quiz');

  loadQuestion();
}

function loadQuestion(){

  clearInterval(timer);

  timeLeft = 20;

  const q = questions[qIndex];

  document.getElementById('qNum').innerText =
    `Question ${qIndex + 1} of ${questions.length}`;

  document.getElementById('qText').innerText =
    q.q;

  document.getElementById('progressFill').style.width =
    ((qIndex / questions.length) * 100) + '%';

  const optionsDiv =
    document.getElementById('qOptions');

  optionsDiv.innerHTML = '';

  q.opts.forEach(opt => {

    const btn = document.createElement('button');

    btn.className = 'option';

    btn.innerText = opt;

    btn.onclick = () =>
      checkAnswer(btn,opt,q.ans);

    optionsDiv.appendChild(btn);
  });

  timer = setInterval(() => {

    timeLeft--;

    document.getElementById('timerBadge').innerText =
      '⏱ ' + timeLeft + 's';

    if(timeLeft <= 0){

      clearInterval(timer);

      nextQuestion();
    }

  },1000);
}

function checkAnswer(btn,selected,correct){

  clearInterval(timer);

  document.querySelectorAll('.option')
    .forEach(o => {

      o.disabled = true;

      if(o.innerText === correct){

        o.classList.add('correct');
      }
    });

  if(selected === correct){

    score++;
    btn.classList.add('correct');

  } else {

    btn.classList.add('wrong');
  }

  document.getElementById('nextBtn').style.display =
    'inline-block';
}

function nextQuestion(){

  qIndex++;

  if(qIndex >= questions.length){

    endQuiz();

  } else {

    document.getElementById('nextBtn').style.display =
      'none';

    loadQuestion();
  }
}

function endQuiz(){

  showPage('result');

  document.getElementById('scoreNum').innerText =
    score;

  document.getElementById('rsCorrect').innerText =
    score;

  document.getElementById('rsWrong').innerText =
    questions.length - score;

  const accuracy =
    Math.round((score / questions.length) * 100);

  document.getElementById('rsAccuracy').innerText =
    accuracy + '%';

  document.getElementById('resultMsg').innerText =
    accuracy >= 70
      ? 'Excellent Work 🎉'
      : 'Keep Practicing 💪';
}

// ======================
// UTILITIES
// ======================

function showMsg(el,msg){

  el.style.display = 'block';
  el.className = 'status-msg error';
  el.innerText = msg;
}

function showToast(msg){

  const t = document.getElementById('toast');

  t.innerText = msg;

  t.classList.add('show');

  setTimeout(() => {

    t.classList.remove('show');

  },2500);
}

// ======================
// INIT
// ======================

if(currentUser){

  document.getElementById('navUser').innerText =
    '👤 ' + currentUser.name;

  document.getElementById('navUser').style.display =
    'inline';

  document.getElementById('navSignout').style.display =
    'inline';

  document.getElementById('navSignin').style.display =
    'none';

  showPage('home');
}
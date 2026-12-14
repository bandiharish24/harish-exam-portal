
const $ = id => document.getElementById(id);

let subject = "";
let questions = [];
let answers = [];
let current = 0;
let deadline = 0;
let interval = null;
let active = false;

function show(page) {
  ["home", "exam", "results"].forEach(id => {
    $(id).hidden = id !== page;
  });
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className) node.className = className;
  return node;
}

function getHistory() {
  try {
    return JSON.parse(
      localStorage.getItem("harishExamHistory") || "[]"
    );
  } catch {
    return [];
  }
}

function renderHome() {
  show("home");
  $("subjects").replaceChildren();

  Object.keys(questionBank).forEach(name => {
    const card = element("div", "", "subject");

    card.append(
      element("h3", name),
      element("p", questionBank[name].length + " Questions")
    );

    const button = element("button", "Start Practice");
    button.onclick = () => startExam(name);
    card.append(button);

    $("subjects").append(card);
  });

  const history = getHistory();
  $("history").replaceChildren();

  if (!history.length) {
    $("history").append(
      element("p", "No tests completed yet.")
    );
  }

  history.forEach(test => {
    const card = element("div", "", "panel");

    card.append(
      element("strong", test.subject),
      element("p", "Score: " + test.score + "/" + test.total),
      element("small", test.date)
    );

    $("history").append(card);
  });
}

function startExam(name) {
  clearInterval(interval);

  subject = name;
  questions = [...questionBank[name]];
  answers = Array(questions.length).fill(null);
  current = 0;
  active = true;

  // One minute per question.
  deadline = Date.now() + questions.length * 60000;

  $("exam-title").textContent = name;

  show("exam");
  renderQuestion();
  updateTimer();

  interval = setInterval(updateTimer, 250);
}

function updateTimer() {
  const remaining = Math.max(
    0,
    Math.ceil((deadline - Date.now()) / 1000)
  );

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  $("timer").textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");

  if (remaining === 0 && active) {
    finishExam();
  }
}

function renderQuestion() {
  const question = questions[current];

  $("question-number").textContent =
    "Question " + (current + 1) +
    " of " + questions.length;

  $("question").textContent = question.q;
  $("options").replaceChildren();

  question.options.forEach((option, index) => {
    const button = element(
      "button",
      String.fromCharCode(65 + index) + ". " + option,
      "option"
    );

    if (answers[current] === index) {
      button.classList.add("selected");
    }

    button.setAttribute(
      "aria-pressed",
      answers[current] === index
    );

    button.onclick = () => {
      answers[current] =
        answers[current] === index ? null : index;
      renderQuestion();
    };

    $("options").append(button);
  });

  $("previous").disabled = current === 0;
  $("next").disabled = current === questions.length - 1;

  $("progress").max = questions.length;
  $("progress").value =
    answers.filter(a => a !== null).length;

  renderPalette();
}

function renderPalette() {
  $("palette").replaceChildren();

  questions.forEach((question, index) => {
    const button = element("button", index + 1);

    if (answers[index] !== null) {
      button.classList.add("answered");
    }

    if (index === current) {
      button.classList.add("current");
    }

    button.onclick = () => {
      current = index;
      renderQuestion();
    };

    $("palette").append(button);
  });
}

function finishExam() {
  if (!active) return;

  active = false;
  clearInterval(interval);

  let correct = 0;
  let wrong = 0;
  let skipped = 0;

  questions.forEach((question, index) => {
    if (answers[index] === null) {
      skipped++;
    } else if (answers[index] === question.answer) {
      correct++;
    } else {
      wrong++;
    }
  });

  const percentage = Math.round(
    correct / questions.length * 100
  );

  $("score").replaceChildren(
    element("h2", correct + " / " + questions.length),
    element("h3", "Score: " + percentage + "%"),
    element("p", "Correct: " + correct),
    element("p", "Incorrect: " + wrong),
    element("p", "Unanswered: " + skipped)
  );

  const history = getHistory();

  history.unshift({
    subject: subject,
    score: correct,
    total: questions.length,
    date: new Date().toLocaleString()
  });

  try {
    localStorage.setItem(
      "harishExamHistory",
      JSON.stringify(history.slice(0, 30))
    );
  } catch {
    // The test still works if browser storage is blocked.
  }

  $("review").replaceChildren();

  questions.forEach((question, index) => {
    const isCorrect = answers[index] === question.answer;

    const card = element(
      "div",
      "",
      "panel " + (isCorrect ? "correct" : "wrong")
    );

    const selected = answers[index] === null
      ? "Not attempted"
      : question.options[answers[index]];

    card.append(
      element("h3", (index + 1) + ". " + question.q),
      element("p", "Your answer: " + selected),
      element(
        "p",
        "Correct answer: " +
        question.options[question.answer]
      ),
      element("p", "Explanation: " + question.explanation)
    );

    $("review").append(card);
  });

  show("results");
  window.scrollTo(0, 0);
}

$("previous").onclick = () => {
  if (current > 0) {
    current--;
    renderQuestion();
  }
};

$("next").onclick = () => {
  if (current < questions.length - 1) {
    current++;
    renderQuestion();
  }
};

$("submit").onclick = () => {
  const unanswered =
    answers.filter(a => a === null).length;

  if (confirm(
    "Submit test? Unanswered questions: " + unanswered
  )) {
    finishExam();
  }
};

$("return-home").onclick = renderHome;

window.addEventListener("beforeunload", event => {
  if (active) {
    event.preventDefault();
    event.returnValue = "";
  }
});

renderHome();
      

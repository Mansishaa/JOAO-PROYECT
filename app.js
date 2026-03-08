const STORAGE_KEY = "notes_app_state_v1";

const state = {
  maxGrade: 20,
  classSize: 100,
  courses: [],
};

const refs = {
  maxGrade: document.getElementById("max-grade"),
  classSize: document.getElementById("class-size"),
  courseName: document.getElementById("course-name"),
  courseWeight: document.getElementById("course-weight"),
  addCourse: document.getElementById("add-course"),
  addSeven: document.getElementById("add-seven"),
  courses: document.getElementById("courses"),
  empty: document.getElementById("empty-state"),
  overall: document.getElementById("overall-average"),
  rank: document.getElementById("estimated-rank"),
  simple: document.getElementById("simple-average"),
  count: document.getElementById("course-count"),
  template: document.getElementById("course-template"),
};

function uid() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
}

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      maxGrade: state.maxGrade,
      classSize: state.classSize,
      courses: state.courses,
    })
  );
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const saved = JSON.parse(raw);
    state.maxGrade = Math.max(0.1, toNumber(saved.maxGrade, 20));
    state.classSize = Math.max(1, Math.floor(toNumber(saved.classSize, 100)));
    state.courses = Array.isArray(saved.courses) ? saved.courses : [];
    refs.maxGrade.value = String(state.maxGrade);
    refs.classSize.value = String(state.classSize);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function addCourseByValues(name, weight) {
  if (!name || weight <= 0) return;
  state.courses.push({ id: uid(), name, weight, evaluations: [] });
}

function addCourse() {
  const name = refs.courseName.value.trim();
  const weight = toNumber(refs.courseWeight.value, 1);
  addCourseByValues(name, weight);
  refs.courseName.value = "";
  refs.courseWeight.value = "1";
  render();
}

function addSevenCourses() {
  for (let i = 1; i <= 7; i += 1) {
    addCourseByValues(`Curso ${i}`, 1);
  }
  render();
}

function addEvaluation(courseId, name, grade, weight) {
  const course = state.courses.find((c) => c.id === courseId);
  if (!course) return;
  if (!name || grade < 0 || weight <= 0) return;

  course.evaluations.push({ id: uid(), name, grade, weight });
  render();
}

function deleteEvaluation(courseId, evalId) {
  const course = state.courses.find((c) => c.id === courseId);
  if (!course) return;

  course.evaluations = course.evaluations.filter((e) => e.id !== evalId);
  render();
}

function computeCourseAverage(course) {
  const totalWeight = course.evaluations.reduce((acc, e) => acc + e.weight, 0);
  if (totalWeight === 0) return 0;

  const weighted = course.evaluations.reduce((acc, e) => acc + e.grade * e.weight, 0);
  return weighted / totalWeight;
}

function computeOverallAverage() {
  const totalCourseWeight = state.courses.reduce((acc, c) => acc + c.weight, 0);
  if (totalCourseWeight === 0) return 0;

  const weighted = state.courses.reduce(
    (acc, c) => acc + computeCourseAverage(c) * c.weight,
    0
  );
  return weighted / totalCourseWeight;
}

function computeSimpleAverage() {
  if (state.courses.length === 0) return 0;
  const total = state.courses.reduce((acc, c) => acc + computeCourseAverage(c), 0);
  return total / state.courses.length;
}

function estimateRank(overallAverage) {
  const maxGrade = state.maxGrade;
  const classSize = state.classSize;

  if (classSize <= 0 || maxGrade <= 0) return "-";

  const normalized = Math.max(0, Math.min(1, overallAverage / maxGrade));
  const rank = Math.max(1, Math.round((1 - normalized) * (classSize - 1) + 1));
  return `${rank} de ${classSize}`;
}

function renderCourse(course) {
  const node = refs.template.content.firstElementChild.cloneNode(true);
  node.querySelector(".course-title").textContent = course.name;
  node.querySelector(".course-meta").textContent = `Peso del curso: ${course.weight}`;
  node.querySelector(".course-weight-info").textContent = `Creditos/Peso: ${course.weight}`;

  const avg = computeCourseAverage(course);
  node.querySelector(".course-average").textContent = `Promedio del curso: ${avg.toFixed(2)}`;

  const list = node.querySelector(".eval-list");
  const totalWeight = course.evaluations.reduce((acc, e) => acc + e.weight, 0);

  if (course.evaluations.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = '<td colspan="5">Sin evaluaciones aun.</td>';
    list.appendChild(tr);
  } else {
    const base = totalWeight || 1;

    for (const ev of course.evaluations) {
      const tr = document.createElement("tr");
      const contribution = (ev.grade * ev.weight) / base;
      tr.innerHTML = `
        <td>${ev.name}</td>
        <td>${ev.grade.toFixed(2)}</td>
        <td>${ev.weight.toFixed(2)}%</td>
        <td>${contribution.toFixed(2)}</td>
        <td><button class="btn delete" data-eid="${ev.id}">Eliminar</button></td>
      `;
      list.appendChild(tr);
    }
  }

  const nameInput = node.querySelector(".eval-name");
  const gradeInput = node.querySelector(".eval-grade");
  const weightInput = node.querySelector(".eval-weight");

  node.querySelector(".add-eval").addEventListener("click", () => {
    addEvaluation(
      course.id,
      nameInput.value.trim(),
      toNumber(gradeInput.value, -1),
      toNumber(weightInput.value, 0)
    );
  });

  list.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) return;
    const evalId = target.dataset.eid;
    if (!evalId) return;
    deleteEvaluation(course.id, evalId);
  });

  const rankLabel = node.querySelector(".course-rank");
  if (totalWeight !== 100 && totalWeight > 0) {
    rankLabel.textContent = `Ponderacion actual: ${totalWeight.toFixed(2)}% (ideal 100%)`;
    rankLabel.classList.add("warn");
  } else if (totalWeight === 100) {
    rankLabel.textContent = "Ponderacion completa: 100%";
    rankLabel.classList.remove("warn");
  } else {
    rankLabel.textContent = "Agrega pesos para calcular correctamente";
    rankLabel.classList.add("warn");
  }

  node.querySelector(".delete-course").addEventListener("click", () => {
    state.courses = state.courses.filter((c) => c.id !== course.id);
    render();
  });

  return node;
}

function render() {
  refs.courses.innerHTML = "";

  for (const course of state.courses) {
    refs.courses.appendChild(renderCourse(course));
  }

  refs.empty.style.display = state.courses.length ? "none" : "block";

  const overall = computeOverallAverage();
  const simple = computeSimpleAverage();
  refs.overall.textContent = overall.toFixed(2);
  refs.rank.textContent = estimateRank(overall);
  refs.simple.textContent = simple.toFixed(2);
  refs.count.textContent = String(state.courses.length);
  saveState();
}

refs.maxGrade.addEventListener("input", () => {
  state.maxGrade = Math.max(0.1, toNumber(refs.maxGrade.value, 20));
  render();
});

refs.classSize.addEventListener("input", () => {
  state.classSize = Math.max(1, Math.floor(toNumber(refs.classSize.value, 100)));
  render();
});

refs.addCourse.addEventListener("click", addCourse);
refs.addSeven.addEventListener("click", addSevenCourses);
refs.courseName.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addCourse();
});

loadState();
render();

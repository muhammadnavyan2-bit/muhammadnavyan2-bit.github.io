const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (selector) => document.querySelector(selector);

/* ---------- Pictures that move with the scroll and the pointer ---------- */
const groups = [...document.querySelectorAll(".shots")];

function followScroll() {
    for (const group of groups) {
        const box = group.getBoundingClientRect();
        // -1 when the pictures enter from below, 0 in the middle, 1 when they leave at the top.
        const position = (innerHeight / 2 - (box.top + box.height / 2)) / innerHeight;
        group.style.setProperty("--p", Math.max(-1, Math.min(1, position)).toFixed(3));
    }
}
if (!calm) {
    let isWaiting = false;
    addEventListener("scroll", () => {
        if (isWaiting) return;
        isWaiting = true;
        requestAnimationFrame(() => { isWaiting = false; followScroll(); });
    }, { passive: true });
    followScroll();

    for (const group of groups) {
        group.addEventListener("pointermove", (event) => {
            if (event.pointerType !== "mouse") return;
            const box = group.getBoundingClientRect();
            group.style.setProperty("--x", ((event.clientX - box.left) / box.width - .5).toFixed(3));
            group.style.setProperty("--y", ((event.clientY - box.top) / box.height - .5).toFixed(3));
        });
        group.addEventListener("pointerleave", () => {
            group.style.setProperty("--x", 0);
            group.style.setProperty("--y", 0);
        });
    }
}

// Clicking a picture brings it to the front.
for (const shot of document.querySelectorAll(".shot")) {
    shot.addEventListener("click", () => {
        for (const other of shot.parentElement.querySelectorAll(".shot")) other.classList.toggle("front", other === shot);
    });
}

/* ---------- Small Sawaal: the answer arrives word by word ---------- */
const answers = [
    "سورج کی روشنی میں کئی رنگ ہوتے ہیں۔ ہوا نیلے رنگ کو باقی رنگوں سے زیادہ بکھیرتی ہے، اس لیے آسمان ہمیں نیلا نظر آتا ہے۔",
    "A thread is a second line of work inside one program. While one thread waits for a slow job, another can keep going.",
    "RAM کمپیوٹر کی عارضی یادداشت ہے۔ جو پروگرام کھلے ہوں وہ اسی میں رہتے ہیں، اور کمپیوٹر بند ہونے پر یہ خالی ہو جاتی ہے۔",
];
const questions = [...document.querySelectorAll("#demo-ask button")];
const answer = $("#demo-answer");
let typing;

function showAnswer(index) {
    clearInterval(typing);
    questions.forEach((button, i) => button.setAttribute("aria-pressed", i === index));
    answer.dir = questions[index].dir || "ltr";
    answer.lang = questions[index].lang || "en";
    const words = answers[index].split(" ");
    if (calm) {
        answer.textContent = answers[index];
        return;
    }
    let count = 0;
    answer.textContent = "";
    answer.classList.add("typing");
    typing = setInterval(() => {
        count += 1;
        answer.textContent = words.slice(0, count).join(" ");
        if (count === words.length) {
            clearInterval(typing);
            answer.classList.remove("typing");
        }
    }, 90);
}
questions.forEach((button, index) => button.addEventListener("click", () => showAnswer(index)));

// The first answer plays by itself when the box comes into view.
new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    if (!questions.some((button) => button.getAttribute("aria-pressed") === "true")) showAnswer(0);
}, { threshold: .6 }).observe($(".demo"));

/* ---------- Tap the wrong word ---------- */
const sentences = [
    { words: ["وہ", "لڑکی", "بہت", "اچھا", "ہے۔"], wrong: 3, fix: "اچھی", why: "Correct. The girl is feminine, so the word changes too." },
    { words: ["میں", "نے", "روز", "بازار", "جاتا", "ہوں۔"], wrong: 1, fix: null, why: "Correct. This word is not needed in the simple present." },
    { words: ["کتاب", "میز", "پر", "رکھا", "ہے۔"], wrong: 3, fix: "رکھی", why: "Correct. A book is feminine in Urdu." },
];
let current = 0;

function showSentence() {
    const { words, wrong, fix, why } = sentences[current];
    $("#quiz-note").textContent = "";
    let isSolved = false;
    $("#sentence").replaceChildren(...words.map((word, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = word;
        button.addEventListener("click", () => {
            if (isSolved) return;
            if (index !== wrong) {
                $("#quiz-note").textContent = "That word is fine. Try another.";
                button.classList.remove("wrong");
                void button.offsetWidth; // lets the shake play again
                button.classList.add("wrong");
                return;
            }
            isSolved = true;
            $("#quiz-note").textContent = why;
            if (fix) {
                button.textContent = fix;
                button.classList.add("right");
            } else {
                button.remove();
            }
        });
        return button;
    }));
}
$("#quiz-next").addEventListener("click", () => {
    current = (current + 1) % sentences.length;
    showSentence();
});
showSentence();

/* ---------- Posters: buttons, or drag with the mouse ---------- */
const strip = $("#strip");
const slide = (direction) => strip.scrollBy({ left: direction * strip.querySelector("img").offsetWidth, behavior: calm ? "auto" : "smooth" });
$("#next").addEventListener("click", () => slide(1));
$("#back").addEventListener("click", () => slide(-1));

let dragFrom = null;
strip.addEventListener("dragstart", (event) => event.preventDefault());
strip.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") dragFrom = { x: event.clientX, left: strip.scrollLeft };
});
addEventListener("pointermove", (event) => {
    if (dragFrom) strip.scrollLeft = dragFrom.left - (event.clientX - dragFrom.x);
});
addEventListener("pointerup", () => { dragFrom = null; });

/* ---------- Copy button, for people with no email app set up ---------- */
const copy = $("#copy");
copy.addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText("muhammadnavyan2@gmail.com");
        copy.textContent = "Copied";
    } catch {
        copy.textContent = "Please select the address to copy it";
    }
    setTimeout(() => { copy.textContent = "Copy email"; }, 2000);
});

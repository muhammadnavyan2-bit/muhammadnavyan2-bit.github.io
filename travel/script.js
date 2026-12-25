// A small trip planner. Each place has five days of ideas, in order.
const trips = {
    paris: ["Paris", [
        "Start at the Eiffel Tower, then walk along the Seine.",
        "Spend the morning in the Louvre and the evening in Montmartre.",
        "Visit the Arc de Triomphe and stroll down the Champs-Élysées.",
        "Take a day trip to the Palace of Versailles.",
        "Slow down in the Latin Quarter and the Luxembourg Gardens.",
    ]],
    dubai: ["Dubai", [
        "Go up the Burj Khalifa and stay for the Dubai Fountain.",
        "Explore the old Al Fahidi district and cross the Creek by boat.",
        "Ride over the dunes and have dinner in the desert.",
        "Relax on Jumeirah Beach and walk around Dubai Marina.",
        "Take a day trip to the Sheikh Zayed Grand Mosque in Abu Dhabi.",
    ]],
    bali: ["Bali", [
        "Settle in Ubud and visit the Sacred Monkey Forest.",
        "Walk through the Tegallalang rice terraces in the morning.",
        "Watch the sunset from Uluwatu Temple.",
        "Climb Mount Batur before sunrise with a guide.",
        "Take a boat to Nusa Penida for the cliffs and clear water.",
    ]],
};

const days = document.querySelector("#days");
const list = document.querySelector("#plan-list");
const posters = document.querySelectorAll(".poster");

function showPlan() {
    const place = document.querySelector("input[name=place]:checked").value;
    const [name, ideas] = trips[place];
    const count = Number(days.value);

    document.querySelector("#days-out").textContent = count;
    document.querySelector("#plan-title").textContent = `${count} ${count === 1 ? "day" : "days"} in ${name}`;

    list.replaceChildren(...ideas.slice(0, count).map((idea, index) => {
        const item = document.createElement("li");
        const day = document.createElement("b");
        day.textContent = `Day ${index + 1}`;
        item.append(day, idea);
        return item;
    }));
    posters.forEach((poster) => poster.setAttribute("aria-pressed", poster.dataset.place === place));
}

// Choosing a poster fills in the planner and takes you there.
posters.forEach((poster) => poster.addEventListener("click", () => {
    document.querySelector(`input[value=${poster.dataset.place}]`).checked = true;
    showPlan();
    document.querySelector("#plan").scrollIntoView();
}));
document.querySelector("#places").addEventListener("change", showPlan);
days.addEventListener("input", showPlan);
showPlan();

// The order ticket. "order" remembers how many of each drink were added.
const order = new Map(); // name -> { price, count }

const lines = document.querySelector("#lines");
const done = document.querySelector("#done");

function change(name, price, step) {
    const count = (order.get(name)?.count || 0) + step;
    if (count > 0) order.set(name, { price, count });
    else order.delete(name);
    done.textContent = "";
    draw();
}

function makeButton(sign, label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = sign;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", onClick);
    return button;
}

function draw() {
    let total = 0;
    lines.replaceChildren(...[...order].map(([name, { price, count }]) => {
        total += price * count;
        const line = document.createElement("li");
        const title = document.createElement("span");
        title.textContent = `${name}, Rs ${price * count}`;
        const number = document.createElement("span");
        number.textContent = count;
        const counter = document.createElement("div");
        counter.className = "count";
        counter.append(
            makeButton("−", `Remove one ${name}`, () => change(name, price, -1)),
            number,
            makeButton("+", `Add one ${name}`, () => change(name, price, 1)),
        );
        line.append(title, counter);
        return line;
    }));

    const isEmpty = order.size === 0;
    document.querySelector("#empty").hidden = !isEmpty || done.textContent !== "";
    document.querySelector("#total-row").hidden = isEmpty;
    document.querySelector("#place").hidden = isEmpty;
    document.querySelector("#total").textContent = `Rs ${total.toLocaleString("en")}`;
}

document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => change(button.dataset.add, Number(button.dataset.price), 1));
});
document.querySelector("#place").addEventListener("click", () => {
    order.clear();
    done.textContent = "Thank you! This is a practice shop, so no real order was sent.";
    draw();
});
draw();

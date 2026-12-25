const $ = id => document.getElementById(id);
const countWords = text => (text.trim().match(/\S+/g) || []).length;

const mode = () => document.querySelector("input[name=mode]:checked").value;

function add(parent, tag, text, className) {
    const element = document.createElement(tag);
    element.dir = "auto";
    element.textContent = text;
    if (className) element.className = className;
    parent.append(element);
    return element;
}

function show(lines) {
    $("result").replaceChildren();
    lines.forEach(line => add($("result"), "p", line));
}

function showSimple(data) {
    const box = $("result");
    box.replaceChildren();
    if (data.note) add(box, "p", data.note, "note");
    if (data.mainIdea) { add(box, "h3", "Main idea"); add(box, "p", data.mainIdea); }
    if (data.points.length) {
        add(box, "h3", "Key points");
        const list = add(box, "ul", "");
        data.points.forEach(point => add(list, "li", point));
    }
    if (data.purpose) { add(box, "h3", "What the writer wants"); add(box, "p", data.purpose); }
}

// What the Copy button gives: plain text without the note.
const plainText = () => [...$("result").querySelectorAll("h3, p:not(.note), li")].map(e => (e.tagName === "LI" ? "- " : "") + e.textContent).join("\n");

// The desktop program answers through its server. The website runs the same C++ code in the page (web/engine.js).
const ask = async request => window.engine ? window.engine(request) : (await fetch("/api/summarize", { method: "POST", body: JSON.stringify(request) })).json();

async function summarize() {
    if ($("go").disabled) return;
    const text = $("text").value;
    $("copy").hidden = true;
    $("info").textContent = "";
    if (!text.trim()) { show(["Paste some text first."]); return; }
    $("go").disabled = true;
    $("go").textContent = "Working...";
    try {
        const data = await ask({ text, mode: mode(), share: $("share").value / 100 });
        if (data.error) { show([data.error]); return; }
        if (data.points) {
            showSimple(data);
            const size = countWords([data.mainIdea, ...data.points, data.purpose].join(" "));
            $("info").textContent = `${countWords(text)} words became ${size}`;
            $("copy").hidden = false;
            return;
        }
        show(data.sentences);
        $("info").textContent = `${data.sentences.length} of ${data.total} sentences, ${countWords(data.sentences.join(" "))} words`;
        $("copy").hidden = false;
    } catch {
        show([window.engine ? "PlainPoint could not load. Check your internet and refresh the page." : "The program is not running. Double-click start.bat, then try again."]);
    } finally {
        $("go").disabled = false;
        $("go").textContent = "Summarize";
    }
}

const updateCount = () => { $("count").textContent = `${countWords($("text").value)} words, ${$("text").value.length} characters`; };
$("text").oninput = updateCount;
$("share").oninput = () => { $("shareText").textContent = $("share").value + "%"; };
$("go").onclick = summarize;
document.onkeydown = event => { if (event.ctrlKey && event.key === "Enter") { event.preventDefault(); summarize(); } };
$("copy").onclick = async () => {
    try { await navigator.clipboard.writeText(plainText()); $("copy").textContent = "Copied"; }
    catch { $("copy").textContent = "Could not copy"; }
    setTimeout(() => { $("copy").textContent = "Copy"; }, 1500);
};
document.querySelectorAll("input[name=mode]").forEach(input => { input.onchange = () => { $("lengthRow").hidden = mode() !== "key"; }; });
$("lengthRow").hidden = mode() !== "key";

$("open").onclick = () => $("file").click();
$("file").onchange = async () => {
    const file = $("file").files[0];
    $("file").value = "";
    if (!file) return;
    if (!/\.txt$/i.test(file.name)) { $("fileInfo").textContent = "Only .txt files work. For Word or PDF, copy the text and paste it above."; return; }
    if (file.size > 900 * 1024) { $("fileInfo").textContent = "That file is too big. The limit is 900 KB."; return; }
    const bytes = new Uint8Array(await file.arrayBuffer());
    let text;
    if (bytes[0] === 0xff && bytes[1] === 0xfe) text = new TextDecoder("utf-16le").decode(bytes);
    else {
        try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
        catch { text = new TextDecoder("windows-1252").decode(bytes); } // older Notepad files
    }
    if (text.includes("\0") || !text.trim()) { $("fileInfo").textContent = "That file is empty or is not a text file."; return; }
    $("text").value = text;
    updateCount();
    $("fileInfo").textContent = `Opened ${file.name}`;
    summarize();
};

if ($("sample")) $("sample").onclick = async () => {
    try { $("text").value = await (await fetch("samples/water-shortage.txt")).text(); } catch { return; }
    updateCount();
    summarize();
};

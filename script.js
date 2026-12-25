// The copy button is for people whose browser has no email app set up.
const copy = document.querySelector("#copy");
copy.addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText("muhammadnavyan2@gmail.com");
        copy.textContent = "Copied";
    } catch {
        copy.textContent = "Please select the address to copy it";
    }
    setTimeout(() => { copy.textContent = "Copy email"; }, 2000);
});

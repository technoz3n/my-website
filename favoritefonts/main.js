const preview = document.querySelector(".terminal code");
const reset = document.querySelector(".btn-reset");

document.querySelectorAll("li .btn").forEach(button => {
    button.addEventListener("click", () => {
        const fontClass = [...button.classList]
            .find(className => [
                "monocraft",
                "cascadia-code",
                "segoe-ui",
                "rubik",
                "sf-pro"
            ].includes(className));

        preview.className = fontClass;
    });
});

reset.addEventListener("click", () => {
    preview.className = "";
});
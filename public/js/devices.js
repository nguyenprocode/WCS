(function () {
    "use strict";

    // Thêm / sửa thiết bị tại đây: [tên, rộng, cao]
    const DEVICES = [
        ["Desktop", 1366, 768],
        ["Full HD", 1920, 1080],
        ["Laptop", 1280, 800],
        ["iPad Pro", 1024, 1366],
        ["iPad", 768, 1024],
        ["iPhone Pro Max", 430, 932],
        ["iPhone", 390, 844],
        ["Android", 360, 800],
        ["Điện thoại nhỏ", 320, 568]
    ];
    const KEY = "wcs_preview_device_v1";

    const section = document.getElementById("previewSection");
    const viewport = document.getElementById("previewViewport");
    if (!section || !viewport || !window.setPreviewSize) return;

    let state = { name: "Desktop", w: 1366, h: 768, zoom: "fit" };
    try { Object.assign(state, JSON.parse(localStorage.getItem(KEY))); } catch (e) { }

    const bar = document.createElement("div");
    bar.className = "device-bar";
    bar.innerHTML =
        '<select aria-label="Chọn thiết bị">' +
        DEVICES.map(d => `<option value="${d[0]}">${d[0]} (${d[1]}×${d[2]})</option>`).join("") +
        '<option value="custom">Tùy chỉnh</option></select>' +
        '<input type="number" min="200" max="3840" aria-label="Chiều rộng (px)">×' +
        '<input type="number" min="200" max="3840" aria-label="Chiều cao (px)">' +
        '<button type="button" data-act="rotate">Xoay</button>' +
        '<button type="button" data-act="zoom"></button>' +
        '<button type="button" data-act="max"></button>' +
        '<span title="Mốc breakpoint theo chiều rộng"></span>';
    section.insertBefore(bar, viewport);

    const select = bar.querySelector("select");
    const [wInput, hInput] = bar.querySelectorAll("input");
    const zoomBtn = bar.querySelector('[data-act="zoom"]');
    const maxBtn = bar.querySelector('[data-act="max"]');
    const badge = bar.querySelector("span");

    function apply() {
        const clamp = n => Math.min(3840, Math.max(200, Math.round(n) || 200));
        state.w = clamp(state.w);
        state.h = clamp(state.h);

        select.value = DEVICES.some(d => d[0] === state.name) ? state.name : "custom";
        wInput.value = state.w;
        hInput.value = state.h;
        zoomBtn.textContent = state.zoom === "fit" ? "Vừa khung" : "100%";
        maxBtn.textContent = section.classList.contains("preview-max") ? "Thu nhỏ" : "Phóng to";
        badge.textContent = state.w < 576 ? "xs <576" : state.w < 768 ? "sm ≥576" :
            state.w < 992 ? "md ≥768" : state.w < 1200 ? "lg ≥992" : "xl ≥1200";

        window.setPreviewSize(state.w, state.h, state.zoom);
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
    }

    select.addEventListener("change", () => {
        const d = DEVICES.find(item => item[0] === select.value);
        if (d) [state.name, state.w, state.h] = d;
        else state.name = "custom";
        apply();
    });

    [wInput, hInput].forEach(input => input.addEventListener("change", () => {
        Object.assign(state, { name: "custom", w: +wInput.value, h: +hInput.value });
        apply();
    }));

    bar.addEventListener("click", event => {
        const act = event.target.dataset && event.target.dataset.act;
        if (!act) return;
        if (act === "rotate") [state.w, state.h] = [state.h, state.w];
        if (act === "zoom") state.zoom = state.zoom === "fit" ? "actual" : "fit";
        if (act === "max") section.classList.toggle("preview-max");
        apply();
    });

    apply();
})();

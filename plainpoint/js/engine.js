// Runs the C++ code inside the browser. The text is never sent anywhere.
(() => {
    const load = async name => {
        const response = await fetch(name);
        if (!response.ok) throw new Error(name);
        return new Uint8Array(await response.arrayBuffer());
    };
    const ready = Promise.all([load("plainpoint.wasm").then(bytes => WebAssembly.compile(bytes)), load("data/stopwords.txt"), load("data/verbs.txt"), load("data/simple_words.txt")]);
    ready.catch(() => {});

    window.engine = async ({ text, mode, share }) => {
        const [module, ...lists] = await ready;
        const nothing = () => 0;
        let memory;
        const zero = (...places) => { const view = new DataView(memory.buffer); places.forEach(p => view.setUint32(p, 0, true)); return 0; };
        const system = { fd_close: nothing, fd_seek: nothing, environ_get: nothing, environ_sizes_get: (a, b) => zero(a, b), fd_write: (f, v, n, written) => zero(written), proc_exit: () => { throw new Error("stopped"); } };
        const { exports: cpp } = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: system });
        memory = cpp.memory;
        cpp._initialize();
        const give = bytes => { const at = cpp.reserve(bytes.length + 1); new Uint8Array(memory.buffer, at, bytes.length).set(bytes); return [at, bytes.length]; };
        const size = cpp.summarize(...[new TextEncoder().encode(text), ...lists].flatMap(give), mode === "simple" ? 1 : 0, share);
        return JSON.parse(new TextDecoder().decode(new Uint8Array(memory.buffer, cpp.result(), size)));
    };
})();

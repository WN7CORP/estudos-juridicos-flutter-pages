// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setUint16),
      AD: x0 => x0.width,
      AE: (x0,x1) => x0.get(x1),
      AF: x0 => x0.changedTouches,
      AG: x0 => x0.first(),
      AH: x0 => x0.minWidth,
      AI: a => a.pop(),
      AJ: (x0,x1) => { x0.width = x1 },
      AK: (x0,x1) => x0.readAsArrayBuffer(x1),
      AL: (x0,x1) => x0.registerCallback(x1),
      AM: x0 => x0.hostElement,
      AN: (x0,x1) => x0.item(x1),
      AO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AP: (x0,x1) => x0.initTokenClient(x1),
      AQ: (x0,x1) => { x0.onpause = x1 },
      AR: x0 => x0.call(),
      AS: (x0,x1) => { x0.type = x1 },
      AT: x0 => x0.buildConfig,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint8),
      BD: x0 => x0.screen,
      BE: (o, p) => p in o,
      BF: x0 => x0.key,
      BG: x0 => x0.next(),
      BH: (x0,x1) => x0.removeProperty(x1),
      BI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      BJ: x0 => x0.style,
      BK: x0 => x0.result,
      BL: x0 => x0.id,
      BM: x0 => x0.location,
      BN: (x0,x1) => x0.item(x1),
      BO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BQ: (x0,x1) => { x0.onend = x1 },
      BR: x0 => x0.toJSON(),
      BS: x0 => ({zoom: x0}),
      BT: x0 => x0.length,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setInt8),
      CD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      CE: (x0,x1) => { x0.textContent = x1 },
      CF: x0 => x0.identifier,
      CG: x0 => x0.current(),
      CH: (x0,x1) => x0.add(x1),
      CI: (a, s, e) => a.slice(s, e),
      CJ: (x0,x1) => { x0.id = x1 },
      CK: () => new XMLHttpRequest(),
      CL: (x0,x1) => { x0.src = x1 },
      CM: (x0,x1) => x0.getModifierState(x1),
      CN: x0 => x0.confidence,
      CO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CQ: (x0,x1) => { x0.onstart = x1 },
      CR: x0 => x0.uid,
      CS: (x0,x1) => x0.applyConstraints(x1),
      CT: x0 => x0.getReader(),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.getInt8),
      DD: x0 => x0.tabIndex,
      DE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DF: x0 => x0.touches,
      DG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      DH: x0 => x0.data,
      DI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      DJ: (x0,x1) => x0.createElement(x1),
      DK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      DL: (x0,x1) => { x0.srcdoc = x1 },
      DM: x0 => x0.metaKey,
      DN: x0 => x0.transcript,
      DO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DP: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10) => ({client_id: x0,callback: x1,scope: x2,include_granted_scopes: x3,prompt: x4,enable_granular_consent: x5,enable_serial_consent: x6,login_hint: x7,hd: x8,state: x9,error_callback: x10}),
      DQ: x0 => x0.localService,
      DR: x0 => x0.port,
      DS: x0 => x0.getSupportedConstraints(),
      DT: x0 => x0.value,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      ED: (x0,x1) => x0.contains(x1),
      EE: x0 => x0.matches,
      EF: x0 => x0.pressure,
      EG: x0 => x0.v8BreakIterator,
      EH: (x0,x1) => x0.removeAttribute(x1),
      EI: (x0,x1) => x0.getRandomValues(x1),
      EJ: () => globalThis.document,
      EK: x0 => x0.send(),
      EL: (x0,x1,x2) => x0.postMessage(x1,x2),
      EM: x0 => x0.altKey,
      EN: x0 => x0.length,
      EO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EP: x0 => x0.message,
      EQ: x0 => x0.voice,
      ER: x0 => x0.host,
      ES: x0 => x0.getVideoTracks(),
      ET: x0 => x0.done,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      FD: x0 => x0.activeElement,
      FE: (x0,x1) => x0.matchMedia(x1),
      FF: x0 => x0.tiltY,
      FG: () => globalThis.Intl,
      FH: (x0,x1) => { x0.value = x1 },
      FI: () => globalThis.crypto,
      FJ: () => globalThis.window,
      FK: x0 => x0.type,
      FL: x0 => x0.protocol,
      FM: x0 => x0.ctrlKey,
      FN: x0 => x0.length,
      FO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FP: x0 => x0.type,
      FQ: (x0,x1) => { x0.fetchTimeoutMillis = x1 },
      FR: x0 => x0.protocol,
      FS: x0 => x0.getCapabilities(),
      FT: x0 => x0.read(),
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.parentNode,
      GE: x0 => x0.matches,
      GF: x0 => x0.tiltX,
      GG: (x0,x1) => x0.segment(x1),
      GH: (x0,x1) => { x0.value = x1 },
      GI: l => new DataView(new ArrayBuffer(l)),
      GJ: x0 => x0.src,
      GK: x0 => x0.response,
      GL: (x0,x1,x2) => x0.close(x1,x2),
      GM: x0 => x0.isComposing,
      GN: x0 => x0.results,
      GO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GP: x0 => x0.error_description,
      GQ: (x0,x1) => { x0.minimumFetchIntervalMillis = x1 },
      GR: x0 => x0.emulatorConfig,
      GS: x0 => x0.max,
      GT: x0 => x0.body,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.tagName,
      HE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      HF: x0 => x0.pointerType,
      HG: x0 => x0.index,
      HH: x0 => x0.value,
      HI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      HJ: x0 => x0.close(),
      HK: (x0,x1) => { x0.responseType = x1 },
      HL: x0 => x0.close(),
      HM: x0 => x0.code,
      HN: (x0,x1) => x0.key(x1),
      HO: (x0,x1) => { x0.playbackRate = x1 },
      HP: x0 => x0.expires_in,
      HQ: x0 => x0.settings,
      HR: (x0,x1) => globalThis.firebase_auth.connectAuthEmulator(x0,x1),
      HS: x0 => x0.min,
      HT: (x0,x1) => new OffscreenCanvas(x0,x1),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.target,
      IE: f => f.dartFunction,
      IF: x0 => x0.pointerId,
      IG: x0 => x0.next(),
      IH: x0 => x0.selectionDirection,
      II: () => new AbortController(),
      IJ: x0 => x0.height,
      IK: x0 => x0.vendor,
      IL: (x0,x1) => x0.send(x1),
      IM: x0 => x0.repeat,
      IN: x0 => x0.length,
      IO: x0 => x0.currentTime,
      IP: x0 => x0.error,
      IQ: x0 => globalThis.firebase_remote_config.getRemoteConfig(x0),
      IR: x0 => x0.hostname,
      IS: x0 => x0.zoom,
      IT: x0 => x0.assetBase,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.clientY,
      JE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JF: x0 => x0.getCoalescedEvents(),
      JG: x0 => x0.value,
      JH: x0 => x0.selectionStart,
      JI: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      JJ: x0 => x0.width,
      JK: x0 => x0.navigator,
      JL: () => new Array(),
      JM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JN: x0 => ({name: x0}),
      JO: x0 => x0.message,
      JP: x0 => x0.access_token,
      JQ: x0 => globalThis.firebase_core.getApp(x0),
      JR: (x0,x1,x2) => ({errorMap: x0,persistence: x1,popupRedirectResolver: x2}),
      JS: x0 => x0.zoom,
      JT: x0 => x0.loader,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientX,
      KE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      KF: s => s.trimLeft(),
      KG: x0 => x0.done,
      KH: x0 => x0.selectionEnd,
      KI: (x0,x1) => globalThis.fetch(x0,x1),
      KJ: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      KK: (x0,x1) => x0.writeText(x1),
      KL: (x0,x1) => new WebSocket(x0,x1),
      KM: (x0,x1) => x0.canShare(x1),
      KN: (x0,x1) => x0.query(x1),
      KO: x0 => x0.code,
      KP: (x0,x1,x2) => x0.hasGrantedAllScopes(x1,x2),
      KQ: x0 => x0.name,
      KR: (x0,x1) => globalThis.firebase_auth.initializeAuth(x0,x1),
      KS: x0 => ({torch: x0}),
      KT: () => globalThis._flutter,
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      LD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      LE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      LF: s => s.toUpperCase(),
      LG: (o, m, a) => o[m].apply(o, a),
      LH: x0 => x0.value,
      LI: (x0,x1) => x0.get(x1),
      LJ: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      LK: x0 => x0.clipboard,
      LL: x0 => x0.reason,
      LM: (x0,x1) => x0.share(x1),
      LN: x0 => ({audio: x0}),
      LO: x0 => x0.error,
      LP: () => globalThis.google.accounts.oauth2,
      LQ: (x0,x1) => { x0.defaultConfig = x1 },
      LR: () => globalThis.firebase_auth.browserPopupRedirectResolver,
      LS: (o) => Array.isArray(o) || o instanceof Array,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      ME: (o, i) => o[i],
      MF: x0 => x0.pop(),
      MG: x0 => x0.iterator,
      MH: x0 => x0.selectionDirection,
      MI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      MJ: (x0,x1) => x0.createImageBitmap(x1),
      MK: x0 => x0.close(),
      ML: x0 => x0.code,
      MM: x0 => x0.message,
      MN: (x0,x1) => x0.getUserMedia(x1),
      MO: x0 => x0.duration,
      MP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MQ: x0 => globalThis.firebase_remote_config.fetchAndActivate(x0),
      MR: () => globalThis.firebase_auth.debugErrorMap,
      MS: x0 => x0.torch,
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1) => x0.closest(x1),
      NE: o => o.length,
      NF: x0 => x0.flags,
      NG: () => globalThis.Symbol,
      NH: x0 => x0.selectionStart,
      NI: (x0,x1) => x0.forEach(x1),
      NJ: x0 => new Blob(x0),
      NK: (x0,x1) => x0.append(x1),
      NL: x0 => x0.readyState,
      NM: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      NN: x0 => x0.getAudioTracks(),
      NO: (x0,x1) => { x0.currentTime = x1 },
      NP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NQ: (x0,x1) => globalThis.firebase_remote_config.getString(x0,x1),
      NR: () => globalThis.firebase_auth.browserSessionPersistence,
      NS: x0 => x0.torch,
      O: o => o === undefined,
      OB: x0 => new Int32Array(x0),
      OC: (x0,x1) => x0.querySelector(x1),
      OD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      OE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      OF: (a, s) => a.join(s),
      OG: (x0,x1) => new Intl.Segmenter(x0,x1),
      OH: x0 => x0.selectionEnd,
      OI: x0 => x0.name,
      OJ: x0 => x0.close(),
      OK: (x0,x1,x2) => x0.insertRule(x1,x2),
      OL: (x0,x1) => { x0.binaryType = x1 },
      OM: x0 => x0.click(),
      ON: x0 => x0.stop(),
      OO: (x0,x1) => { x0.preload = x1 },
      OP: (x0,x1,x2) => ({enableHighAccuracy: x0,timeout: x1,maximumAge: x2}),
      OQ: (x0,x1) => globalThis.firebase_remote_config.getBoolean(x0,x1),
      OR: () => globalThis.firebase_auth.browserLocalPersistence,
      OS: x0 => x0.enumerateDevices(),
      P: (x0,x1) => x0.exec(x1),
      PB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      PC: (x0,x1) => x0.item(x1),
      PD: (handle) => clearTimeout(handle),
      PE: x0 => x0.language,
      PF: (x0,x1) => x0.error(x1),
      PG: x0 => x0.Segmenter,
      PH: (x0,x1) => { x0.name = x1 },
      PI: x0 => x0.statusText,
      PJ: x0 => x0.naturalHeight,
      PK: (x0,x1) => x0.add(x1),
      PL: x0 => globalThis.fetch(x0),
      PM: x0 => x0.remove(),
      PN: (o,s,v) => o[s] = v,
      PO: (x0,x1) => { x0.src = x1 },
      PP: (x0,x1,x2,x3) => x0.getCurrentPosition(x1,x2,x3),
      PQ: (x0,x1) => globalThis.firebase_remote_config.getNumber(x0,x1),
      PR: () => globalThis.firebase_auth.indexedDBLocalPersistence,
      PS: x0 => x0.label,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint32Array(x0),
      QC: x0 => x0.length,
      QD: x0 => x0.maxTouchPoints,
      QE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      QF: () => globalThis.console,
      QG: x0 => x0.buffer,
      QH: (x0,x1) => { x0.placeholder = x1 },
      QI: x0 => x0.url,
      QJ: x0 => x0.naturalWidth,
      QK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QL: x0 => x0.arrayBuffer(),
      QM: (o, a) => o + a,
      QN: () => Symbol("jsBoxedDartObjectProperty"),
      QO: x0 => x0.src,
      QP: x0 => x0.message,
      QQ: x0 => x0.getUpdatedKeys(),
      QR: x0 => x0.token,
      QS: x0 => x0.facingMode,
      R: o => o,
      RB: x0 => new Float32Array(x0),
      RC: (x0,x1) => x0.querySelectorAll(x1),
      RD: x0 => x0.platform,
      RE: () => globalThis.window.FinalizationRegistry,
      RF: s => s.trimRight(),
      RG: x0 => x0.wasmMemory,
      RH: (x0,x1) => { x0.autocomplete = x1 },
      RI: x0 => x0.status,
      RJ: (x0,x1) => { x0.src = x1 },
      RK: x0 => x0.preventDefault(),
      RL: (x0,x1,x2) => x0.insertBefore(x1,x2),
      RM: x0 => x0.children,
      RN: x0 => x0.mediaDevices,
      RO: x0 => x0.play(),
      RP: x0 => x0.code,
      RQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      RR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RS: x0 => x0.facingMode,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      SC: (x0,x1) => x0.getAttribute(x1),
      SD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      SE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SF: x0 => x0.blur(),
      SG: () => globalThis.window._flutter_skwasmInstance,
      SH: (x0,x1) => { x0.type = x1 },
      SI: x0 => x0.getReader(),
      SJ: x0 => x0.displayHeight,
      SK: x0 => x0.createRange(),
      SL: x0 => x0.id,
      SM: x0 => x0.body,
      SN: x0 => x0.state,
      SO: (x0,x1) => x0.end(x1),
      SP: x0 => x0.speed,
      SQ: (x0,x1) => x0.forEach(x1),
      SR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SS: x0 => x0.deviceId,
      T: o => o instanceof RegExp,
      TB: x0 => new Float64Array(x0),
      TC: x0 => x0.remove(),
      TD: Date.now,
      TE: x0 => new window.FinalizationRegistry(x0),
      TF: x0 => x0.button,
      TG: () => new TextDecoder(),
      TH: (x0,x1) => { x0.name = x1 },
      TI: x0 => x0.read(),
      TJ: x0 => x0.displayWidth,
      TK: (x0,x1) => x0.selectNode(x1),
      TL: x0 => x0.offsetHeight,
      TM: (x0,x1) => { x0.download = x1 },
      TN: x0 => x0.permissions,
      TO: x0 => x0.length,
      TP: x0 => x0.heading,
      TQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TR: (x0,x1,x2) => globalThis.firebase_app_check.onTokenChanged(x0,x1,x2),
      TS: x0 => x0.kind,
      U: (string, times) => string.repeat(times),
      UB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      UC: (x0,x1) => x0.appendChild(x1),
      UD: (x0,x1) => x0.contains(x1),
      UE: (x0,x1) => x0.unregister(x1),
      UF: (x0,x1) => x0.prepend(x1),
      UG: (map, o, v) => map.set(o, v),
      UH: (x0,x1) => { x0.placeholder = x1 },
      UI: x0 => x0.value,
      UJ: x0 => x0.duration,
      UK: x0 => x0.getSelection(),
      UL: x0 => x0.offsetWidth,
      UM: (x0,x1) => { x0.display = x1 },
      UN: (x0,x1) => x0.createMediaStreamSource(x1),
      UO: x0 => x0.buffered,
      UP: x0 => x0.accuracy,
      UQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UR: x0 => new firebase_app_check.ReCaptchaV3Provider(x0),
      US: (x0,x1) => ({video: x0,audio: x1}),
      V: o => o,
      VB: x0 => new ArrayBuffer(x0),
      VC: (x0,x1) => x0.append(x1),
      VD: (decoder, codeUnits) => decoder.decode(codeUnits),
      VE: x0 => x0.preventDefault(),
      VF: x0 => x0.parentElement,
      VG: (map, o) => map.get(o),
      VH: (x0,x1) => { x0.scrollTop = x1 },
      VI: x0 => x0.done,
      VJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      VK: x0 => x0.removeAllRanges(),
      VL: x0 => x0.stopPropagation(),
      VM: (x0,x1) => { x0.href = x1 },
      VN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VO: x0 => x0.pause(),
      VP: x0 => x0.altitudeAccuracy,
      VQ: (x0,x1) => ({error: x0,next: x1}),
      VR: x0 => new firebase_app_check.ReCaptchaEnterpriseProvider(x0),
      VS: (x0,x1) => { x0.srcObject = x1 },
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      WC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      WD: () => new TextDecoder("utf-8", {fatal: true}),
      WE: x0 => x0.parent,
      WF: x0 => x0.innerHeight,
      WG: () => new WeakMap(),
      WH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      WI: x0 => x0.cancel(),
      WJ: (x0,x1) => x0.decode(x1),
      WK: (x0,x1) => x0.addRange(x1),
      WL: x0 => x0.disabled,
      WM: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      WN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WO: (x0,x1) => x0.setSinkId(x1),
      WP: x0 => x0.altitude,
      WQ: (x0,x1) => globalThis.firebase_remote_config.onConfigUpdate(x0,x1),
      WR: x0 => ({provider: x0}),
      WS: x0 => x0.getTracks(),
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new DataView(x0,x1,x2),
      XC: x0 => x0.style,
      XD: () => new TextDecoder("utf-8", {fatal: false}),
      XE: x0 => x0.timeStamp,
      XF: x0 => x0.innerWidth,
      XG: x0 => x0.debugSkipFontRetryDelay,
      XH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      XI: x0 => x0.body,
      XJ: x0 => x0.image,
      XK: () => globalThis.window,
      XL: (x0,x1) => { x0.min = x1 },
      XM: (x0,x1) => ({files: x0,text: x1}),
      XN: x0 => x0.disconnect(),
      XO: (x0,x1) => { x0.volume = x1 },
      XP: x0 => x0.timestamp,
      XQ: x0 => globalThis.firebase_remote_config.activate(x0),
      XR: (x0,x1) => globalThis.firebase_app_check.initializeAppCheck(x0,x1),
      XS: x0 => x0.height,
      Y: x0 => x0.unicode,
      YB: (o, p) => o[p],
      YC: x0 => x0.debugShowSemanticsNodes,
      YD: (a, i, v) => a[i] = v,
      YE: (x0,x1) => x0.hasAttribute(x1),
      YF: x0 => x0.height,
      YG: x0 => x0.status,
      YH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      YI: x0 => x0.headers,
      YJ: x0 => x0.close(),
      YK: (x0,x1) => { x0.innerText = x1 },
      YL: (x0,x1) => { x0.max = x1 },
      YM: (x0,x1) => ({files: x0,title: x1}),
      YN: (x0,x1) => x0.removeTrack(x1),
      YO: (x0,x1) => x0.getAttribute(x1),
      YP: x0 => x0.longitude,
      YQ: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      YR: (x0,x1) => globalThis.firebase_app_check.getToken(x0,x1),
      YS: x0 => x0.width,
      Z: x0 => x0.ignoreCase,
      ZB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      ZC: (x0,x1) => x0.warn(x1),
      ZD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZE: x0 => x0.type,
      ZF: x0 => x0.width,
      ZG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZH: x0 => x0.keyCode,
      ZI: x0 => x0.signal,
      ZJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      ZK: x0 => x0.offsetY,
      ZL: (x0,x1) => { x0.disabled = x1 },
      ZM: x0 => ({files: x0}),
      ZN: x0 => x0.close(),
      ZO: (x0,x1) => x0.debug(x1),
      ZP: x0 => x0.latitude,
      ZQ: x0 => x0.sessionStorage,
      ZR: x0 => globalThis.firebase_app_check.getLimitedUseToken(x0),
      ZS: x0 => x0.srcObject,
      a: x0 => x0.multiline,
      aB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      aC: x0 => x0.console,
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: (x0,x1) => x0.getModifierState(x1),
      aF: x0 => x0.clientHeight,
      aG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aH: (x0,x1) => x0.scrollIntoView(x1),
      aI: x0 => x0.abort(),
      aJ: x0 => new window.ImageDecoder(x0),
      aK: x0 => x0.offsetX,
      aL: (x0,x1) => { x0.scrollLeft = x1 },
      aM: (x0,x1) => ({title: x0,text: x1}),
      aN: (x0,x1) => x0.warn(x1),
      aO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aP: x0 => x0.coords,
      aQ: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromError(x0),
      aR: x0 => x0.measurementId,
      aS: (x0,x1,x2) => x0.setProperty(x1,x2),
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: o => o.byteOffset,
      bC: () => globalThis.window,
      bD: (s) => +s,
      bE: x0 => x0.buttons,
      bF: x0 => x0.clientWidth,
      bG: (x0,x1,x2) => x0.set(x1,x2),
      bH: x0 => x0.multiViewEnabled,
      bI: x0 => new WeakRef(x0),
      bJ: x0 => x0.name,
      bK: x0 => x0.button,
      bL: (x0,x1) => { x0.spellcheck = x1 },
      bM: x0 => ({text: x0}),
      bN: () => globalThis.console,
      bO: x0 => ({createScriptURL: x0}),
      bP: x0 => x0.geolocation,
      bQ: x0 => x0.session,
      bR: x0 => x0.appId,
      bS: (x0,x1) => x0.append(x1),
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.buffer,
      cC: (o, c) => o instanceof c,
      cD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      cE: x0 => x0.ctrlKey,
      cF: x0 => x0.isConnected,
      cG: x0 => x0.arrayBuffer(),
      cH: (x0,x1) => x0.replaceWith(x1),
      cI: x0 => x0.deref(),
      cJ: x0 => x0.repetitionCount,
      cK: x0 => x0.classList,
      cL: (x0,x1) => { x0.disabled = x1 },
      cM: () => ({}),
      cN: x0 => x0.state,
      cO: (x0,x1,x2) => x0.createPolicy(x1,x2),
      cP: x0 => x0.lang,
      cQ: x0 => x0.phoneNumber,
      cR: x0 => x0.messagingSenderId,
      cS: (x0,x1) => { x0.objectFit = x1 },
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: Function.prototype.call.bind(DataView.prototype.getUint8),
      dC: (x0,x1) => x0[x1],
      dD: s => s.trim(),
      dE: x0 => x0.getBoundingClientRect(),
      dF: x0 => x0.head,
      dG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      dH: (x0,x1) => { x0.className = x1 },
      dI: () => globalThis.WeakRef,
      dJ: x0 => x0.frameCount,
      dK: x0 => x0.sheet,
      dL: (x0,x1) => x0.getItem(x1),
      dM: (x0,x1,x2) => new File(x0,x1,x2),
      dN: (x0,x1) => { x0.onended = x1 },
      dO: (x0,x1) => x0.createScriptURL(x1),
      dP: x0 => x0.getVoices(),
      dQ: x0 => x0.uid,
      dR: x0 => x0.storageBucket,
      dS: (x0,x1) => { x0.pointerEvents = x1 },
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: (b, o) => new DataView(b, o),
      eC: x0 => x0.length,
      eD: x0 => x0.classList,
      eE: x0 => x0.y,
      eF: (x0,x1) => { x0.content = x1 },
      eG: (x0,x1) => x0.fetch(x1),
      eH: (x0,x1) => { x0.tabIndex = x1 },
      eI: x0 => x0.naturalHeight,
      eJ: x0 => x0.selectedTrack,
      eK: x0 => x0.head,
      eL: x0 => x0.localStorage,
      eM: (x0,x1) => { x0.type = x1 },
      eN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eO: x0 => x0.head,
      eP: () => globalThis.speechSynthesis,
      eQ: x0 => x0.enrollmentTime,
      eR: x0 => x0.databaseURL,
      eS: (x0,x1) => { x0.transformOrigin = x1 },
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o, l) => new DataView(b, o, l),
      fC: (string, token) => string.split(token),
      fD: x0 => x0.relatedTarget,
      fE: x0 => x0.x,
      fF: (x0,x1) => { x0.name = x1 },
      fG: x0 => x0.fontFallbackBaseUrl,
      fH: (x0,x1) => { x0.action = x1 },
      fI: x0 => x0.naturalWidth,
      fJ: x0 => x0.completed,
      fK: (x0,x1) => x0.unregisterCallback(x1),
      fL: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      fM: x0 => x0.userAgent,
      fN: x0 => x0.suspend(),
      fO: (x0,x1) => { x0.nonce = x1 },
      fP: (x0,x1) => { x0.pitch = x1 },
      fQ: x0 => x0.factorId,
      fR: x0 => x0.authDomain,
      fS: (x0,x1) => { x0.transform = x1 },
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      gC: o => o instanceof Array,
      gD: x0 => x0.hasFocus(),
      gE: x0 => x0.top,
      gF: (x0,x1) => x0.removeChild(x1),
      gG: (handle) => clearInterval(handle),
      gH: (x0,x1) => { x0.method = x1 },
      gI: (x0,x1) => x0.createElement(x1),
      gJ: x0 => x0.ready,
      gK: (x0,x1,x2,x3) => x0.sendCommand(x1,x2,x3),
      gL: x0 => x0.history,
      gM: x0 => x0.stop(),
      gN: (x0,x1) => x0.connect(x1),
      gO: (x0,x1) => x0.querySelectorAll(x1),
      gP: (x0,x1) => { x0.volume = x1 },
      gQ: x0 => x0.displayName,
      gR: x0 => x0.projectId,
      gS: (x0,x1) => { x0.muted = x1 },
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      hC: (a, i) => a[i],
      hD: x0 => x0.shiftKey,
      hE: x0 => x0.left,
      hF: x0 => x0.firstChild,
      hG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      hH: (x0,x1) => { x0.noValidate = x1 },
      hI: (x0,x1) => { x0.pointerEvents = x1 },
      hJ: x0 => x0.tracks,
      hK: () => globalThis.PdfiumWasmCommunicator,
      hL: (x0,x1) => x0.removeItem(x1),
      hM: x0 => x0.abort(),
      hN: x0 => x0.destination,
      hO: (x0,x1) => x0.item(x1),
      hP: (x0,x1) => { x0.rate = x1 },
      hQ: x0 => x0.hints,
      hR: x0 => x0.apiKey,
      hS: (x0,x1) => { x0.autoplay = x1 },
      i: x0 => new Promise(x0),
      iB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      iC: a => a.length,
      iD: x0 => x0.body,
      iE: x0 => x0.scrollTop,
      iF: x0 => x0.viewConstraints,
      iG: () => Date.now(),
      iH: x0 => x0.click(),
      iI: (x0,x1) => { x0.height = x1 },
      iJ: () => globalThis.window.ImageDecoder,
      iK: (x0,x1,x2) => x0.sendCommand(x1,x2),
      iL: (x0,x1,x2) => x0.setItem(x1,x2),
      iM: () => new webkitSpeechRecognition(),
      iN: (x0,x1) => { x0.onmessage = x1 },
      iO: x0 => x0.nonce,
      iP: (x0,x1) => { x0.voice = x1 },
      iQ: x0 => x0.tenantId,
      iR: x0 => x0.options,
      iS: x0 => globalThis.MediaRecorder.isTypeSupported(x0),
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: (t, s) => t.set(s),
      jC: (x0,x1) => x0.test(x1),
      jD: x0 => x0.visibilityState,
      jE: x0 => x0.offsetTop,
      jF: x0 => x0.hostElement,
      jG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      jH: (x0,x1) => x0.getElementsByClassName(x1),
      jI: (x0,x1) => { x0.width = x1 },
      jJ: x0 => x0.decode(),
      jK: (o, p) => delete o[p],
      jL: (x0,x1) => x0.close(x1),
      jM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jN: x0 => x0.port,
      jO: x0 => x0.length,
      jP: x0 => x0.name,
      jQ: x0 => x0.phoneNumber,
      jR: (x0,x1) => x0.removeChild(x1),
      jS: x0 => new Event(x0),
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      kC: x0 => x0.userAgent,
      kD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      kE: x0 => x0.scrollLeft,
      kF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kG: x0 => x0.history,
      kH: (x0,x1) => x0.dispatchEvent(x1),
      kI: x0 => x0.style,
      kJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      kK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kL: x0 => new BroadcastChannel(x0),
      kM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kN: (x0,x1) => x0.addModule(x1),
      kO: (x0,x1) => { x0.src = x1 },
      kP: (x0,x1) => { x0.lang = x1 },
      kQ: x0 => x0.email,
      kR: x0 => x0.firstChild,
      kS: x0 => x0.type,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      lC: x0 => x0.navigator,
      lD: (a, l) => a.length = l,
      lE: x0 => x0.offsetLeft,
      lF: x0 => ({runApp: x0}),
      lG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      lH: (x0,x1) => x0.createEvent(x1),
      lI: (x0,x1) => { x0.src = x1 },
      lJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      lL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lN: x0 => ({parameterData: x0}),
      lO: (x0,x1) => { x0.defer = x1 },
      lP: x0 => x0.pause(),
      lQ: (x0,x1) => globalThis.firebase_auth.getMultiFactorResolver(x0,x1),
      lR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lS: x0 => x0.orientation,
      m: o => [o],
      mB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      mC: Function.prototype.call.bind(String.prototype.toLowerCase),
      mD: x0 => x0.disconnect(),
      mE: x0 => x0.offsetParent,
      mF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      mG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      mH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      mI: () => globalThis.document,
      mJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      mK: x0 => x0.preventDefault(),
      mL: x0 => x0.close(),
      mM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mN: (x0,x1,x2) => new AudioWorkletNode(x0,x1,x2),
      mO: x0 => x0.trustedTypes,
      mP: x0 => x0.cancel(),
      mQ: x0 => x0.customData,
      mR: x0 => x0.parentNode,
      mS: x0 => x0.screen,
      n: (o0, o1) => [o0, o1],
      nB: Function.prototype.call.bind(DataView.prototype.getUint32),
      nC: Object.is,
      nD: x0 => new Intl.Locale(x0),
      nE: x0 => x0.offsetY,
      nF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      nG: o => Object.keys(o),
      nH: x0 => x0.readText(),
      nI: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      nJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nK: (x0,x1) => x0.querySelector(x1),
      nL: (x0,x1) => x0.postMessage(x1),
      nM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nN: x0 => x0.audioWorklet,
      nO: x0 => x0.trustedTypes,
      nP: x0 => x0.resume(),
      nQ: x0 => x0.message,
      nR: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      nS: (x0,x1,x2) => x0.translate(x1,x2),
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      oC: x0 => x0.vendor,
      oD: x0 => x0.region,
      oE: x0 => x0.offsetX,
      oF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      oG: x0 => x0.state,
      oH: x0 => x0.clipboard,
      oI: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      oJ: x0 => x0.send(),
      oK: (x0,x1) => x0.appendChild(x1),
      oL: (x0,x1) => { x0.onmessage = x1 },
      oM: (x0,x1) => { x0.onnomatch = x1 },
      oN: x0 => x0.channelCount,
      oO: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      oP: (x0,x1) => x0.speak(x1),
      oQ: x0 => x0.code,
      oR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oS: (x0,x1,x2) => x0.scale(x1,x2),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: Function.prototype.call.bind(DataView.prototype.getInt32),
      pC: (x0,x1) => x0.createTextNode(x1),
      pD: x0 => x0.script,
      pE: (o, p, r) => o.replace(p, () => r),
      pF: () => typeof dartUseDateNowForTicks !== "undefined",
      pG: x0 => x0.state,
      pH: (x0,x1) => x0.writeText(x1),
      pI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pJ: x0 => x0.status,
      pK: (x0,x1) => { x0.src = x1 },
      pL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      pM: (x0,x1) => { x0.onend = x1 },
      pN: x0 => ({sampleRate: x0}),
      pO: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      pP: (x0,x1) => { x0.text = x1 },
      pQ: x0 => x0.idToken,
      pR: x0 => x0.length,
      pS: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      qC: (x0,x1) => { x0.id = x1 },
      qD: x0 => x0.language,
      qE: (o, p, r) => o.replaceAll(p, () => r),
      qF: () => Date.now(),
      qG: (x0,x1) => x0.go(x1),
      qH: x0 => x0.unlock(),
      qI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qJ: x0 => x0.response,
      qK: (x0,x1) => { x0.async = x1 },
      qL: (x0,x1) => x0.getContext(x1),
      qM: (x0,x1) => { x0.onspeechstart = x1 },
      qN: x0 => new AudioContext(x0),
      qO: (x0,x1,x2) => x0.setAttribute(x1,x2),
      qP: () => new SpeechSynthesisUtterance(),
      qQ: x0 => x0.secret,
      qR: (x0,x1) => x0.item(x1),
      qS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      r: (o, p) => o[p],
      rB: o => o instanceof Uint16Array,
      rC: (x0,x1) => { x0.nonce = x1 },
      rD: x0 => x0.languages,
      rE: x0 => x0.deltaMode,
      rF: () => 1000 * performance.now(),
      rG: x0 => x0.hash,
      rH: (x0,x1) => x0.lock(x1),
      rI: (o, t) => typeof o === t,
      rJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      rK: (x0,x1) => { x0.charset = x1 },
      rL: (x0,x1) => { x0.height = x1 },
      rM: (x0,x1) => { x0.onstart = x1 },
      rN: () => new AudioContext(),
      rO: (x0,x1) => x0.initialize(x1),
      rP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rQ: x0 => x0.accessToken,
      rR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rS: (x0,x1,x2) => x0.toBlob(x1,x2),
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.getUint16),
      sC: x0 => x0.nonce,
      sD: (x0,x1) => x0.observe(x1),
      sE: x0 => x0.deltaY,
      sF: (x0,x1) => x0.requestAnimationFrame(x1),
      sG: x0 => x0.location,
      sH: x0 => x0.orientation,
      sI: x0 => x0.data,
      sJ: (x0,x1) => { x0.responseType = x1 },
      sK: (x0,x1) => { x0.type = x1 },
      sL: (x0,x1) => { x0.width = x1 },
      sM: (x0,x1) => { x0.onerror = x1 },
      sN: x0 => x0.sampleRate,
      sO: () => globalThis.google.accounts.id,
      sP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sQ: x0 => x0.signInMethod,
      sR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sS: (x0,x1) => x0.getContext(x1),
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: o => o instanceof Int16Array,
      tC: () => globalThis.window.flutterConfiguration,
      tD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      tE: x0 => x0.deltaX,
      tF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tG: x0 => x0.search,
      tH: (x0,x1) => x0.querySelector(x1),
      tI: (o, a) => o === a,
      tJ: () => new XMLHttpRequest(),
      tK: x0 => x0.href,
      tL: (x0,x1) => x0.transferFromImageBitmap(x1),
      tM: x0 => x0.error,
      tN: x0 => x0.getSettings(),
      tO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tQ: x0 => x0.providerId,
      tR: x0 => x0.name,
      tS: (x0,x1) => { x0.height = x1 },
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: Function.prototype.call.bind(DataView.prototype.getInt16),
      uC: (x0,x1) => x0.attachShadow(x1),
      uD: x0 => new ResizeObserver(x0),
      uE: x0 => x0.wheelDeltaY,
      uF: x0 => x0.now(),
      uG: x0 => x0.pathname,
      uH: (x0,x1) => { x0.title = x1 },
      uI: x0 => x0.source,
      uJ: (a, l) => a.length = l,
      uK: x0 => x0.location,
      uL: x0 => x0.rasterEndMilliseconds,
      uM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uN: x0 => x0.baseURI,
      uO: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11,x12,x13,x14,x15,x16) => ({client_id: x0,auto_select: x1,callback: x2,login_uri: x3,native_callback: x4,cancel_on_tap_outside: x5,prompt_parent_id: x6,nonce: x7,context: x8,state_cookie_domain: x9,ux_mode: x10,allowed_parent_origin: x11,intermediate_iframe_close_callback: x12,itp_support: x13,login_hint: x14,hd: x15,use_fedcm_for_prompt: x16}),
      uP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uQ: x0 => x0.message,
      uR: x0 => x0.size,
      uS: (x0,x1) => { x0.width = x1 },
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: o => o instanceof Uint8ClampedArray,
      vC: (x0,x1) => x0.createElement(x1),
      vD: (x0,x1) => x0.getPropertyValue(x1),
      vE: x0 => x0.wheelDeltaX,
      vF: x0 => x0.performance,
      vG: (x0,x1) => x0.querySelectorAll(x1),
      vH: (x0,x1) => x0.vibrate(x1),
      vI: x0 => x0.contentWindow,
      vJ: x0 => new Blob(x0),
      vK: x0 => x0.baseURI,
      vL: x0 => x0.rasterStartMilliseconds,
      vM: x0 => x0.start(),
      vN: x0 => x0.document,
      vO: x0 => x0.error,
      vP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vQ: x0 => x0.code,
      vR: x0 => x0.files,
      vS: x0 => x0.videoHeight,
      w: (l, r) => l === r,
      wB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      wC: x0 => x0.scale,
      wD: x0 => globalThis.parseFloat(x0),
      wE: x0 => x0.bottom,
      wF: x0 => new Uint8Array(x0),
      wG: (d, digits) => d.toFixed(digits),
      wH: x0 => x0.content,
      wI: (o, p, v) => o[p] = v,
      wJ: x0 => ({type: x0}),
      wK: x0 => { globalThis.pdfiumWasmWorkerUrl = x0 },
      wL: x0 => x0.imageBitmaps,
      wM: (x0,x1) => { x0.lang = x1 },
      wN: x0 => x0.load(),
      wO: x0 => x0.credential,
      wP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wQ: x0 => x0.name,
      wR: x0 => x0.target,
      wS: x0 => x0.videoWidth,
      x: x0 => x0.random(),
      xB: Function.prototype.call.bind(DataView.prototype.setInt32),
      xC: x0 => x0.visualViewport,
      xD: (x0,x1) => x0.getComputedStyle(x1),
      xE: x0 => x0.right,
      xF: (x0,x1,x2) => x0.slice(x1,x2),
      xG: x0 => x0.maxHeight,
      xH: x0 => x0.document,
      xI: (x0,x1) => { x0.allow = x1 },
      xJ: (x0,x1) => new Blob(x0,x1),
      xK: x0 => globalThis.URL.createObjectURL(x0),
      xL: x0 => x0.canvasKitMaximumSurfaces,
      xM: (x0,x1) => { x0.continuous = x1 },
      xN: (x0,x1) => x0.removeAttribute(x1),
      xO: (o, p) => p in o,
      xP: (x0,x1) => { x0.onboundary = x1 },
      xQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xR: (x0,x1) => { x0.accept = x1 },
      xS: x0 => x0.extraAssets,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setUint32),
      yC: x0 => x0.devicePixelRatio,
      yD: x0 => x0.documentElement,
      yE: x0 => x0.clientY,
      yF: (x0,x1) => x0.decode(x1),
      yG: x0 => x0.maxWidth,
      yH: (a, i) => a.splice(i, 1)[0],
      yI: (x0,x1) => { x0.border = x1 },
      yJ: o => o.byteLength,
      yK: x0 => x0.content,
      yL: x0 => x0.nextSibling,
      yM: (x0,x1) => { x0.interimResults = x1 },
      yN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yO: x0 => x0.groups,
      yP: (x0,x1) => { x0.onerror = x1 },
      yQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yR: (x0,x1) => { x0.multiple = x1 },
      yS: x0 => x0.fontManifest,
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setInt16),
      zC: x0 => x0.height,
      zD: x0 => x0.computedStyleMap(),
      zE: x0 => x0.clientX,
      zF: (x0,x1) => x0.adoptText(x1),
      zG: x0 => x0.minHeight,
      zH: (a, i) => a.splice(i, 1),
      zI: (x0,x1) => { x0.height = x1 },
      zJ: () => new FileReader(),
      zK: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      zL: (x0,x1) => x0.debug(x1),
      zM: (x0,x1) => { x0.onresult = x1 },
      zN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zO: x0 => x0.requestAccessToken(),
      zP: (x0,x1) => { x0.onresume = x1 },
      zQ: (x0,x1,x2) => x0.onAuthStateChanged(x1,x2),
      zR: (x0,x1) => { x0.draggable = x1 },
      zS: x0 => x0.assetManifest,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}

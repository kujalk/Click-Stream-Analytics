import React, { useState } from 'react';

// ─── Reusable primitives ────────────────────────────────────────────────────

function Code({ children, lang = 'go' }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="relative group my-3">
      <pre className="bg-[#060810] border border-white/8 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed font-mono text-green-300 whitespace-pre">
        {children}
      </pre>
      <button
        onClick={copy}
        className="absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-500 border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10"
      >
        {copied ? 'copied!' : 'copy'}
      </button>
    </div>
  );
}

function Tag({ color, children }) {
  return (
    <span
      className="inline-block text-[11px] px-2 py-0.5 rounded-full font-mono border"
      style={{ color, borderColor: color + '50', background: color + '15' }}
    >
      {children}
    </span>
  );
}

function Quiz({ question, choices, answer, explanation }) {
  const [selected, setSelected] = useState(null);
  const done = selected !== null;
  return (
    <div className="mt-4 bg-[#060810] border border-white/8 rounded-xl p-4">
      <div className="text-cyan-400 text-[11px] font-mono mb-2 uppercase tracking-widest">Quick check</div>
      <p className="text-slate-300 text-sm mb-3">{question}</p>
      <div className="flex flex-col gap-2">
        {choices.map((c, i) => {
          let cls = 'text-left text-sm px-3 py-2 rounded-lg border transition-all ';
          if (!done) cls += 'border-white/10 text-slate-400 hover:border-cyan-500/40 hover:text-slate-200 cursor-pointer';
          else if (i === answer) cls += 'border-green-500/60 bg-green-500/10 text-green-300';
          else if (i === selected) cls += 'border-red-500/60 bg-red-500/10 text-red-300';
          else cls += 'border-white/5 text-slate-600';
          return (
            <button key={i} className={cls} onClick={() => !done && setSelected(i)}>
              {c}
            </button>
          );
        })}
      </div>
      {done && (
        <p className="mt-3 text-slate-400 text-xs leading-relaxed border-t border-white/5 pt-3">
          {explanation}
        </p>
      )}
    </div>
  );
}

function Callout({ icon, color, title, children }) {
  return (
    <div className="flex gap-3 p-4 rounded-xl border my-4" style={{ borderColor: color + '40', background: color + '08' }}>
      <span className="text-xl flex-shrink-0">{icon}</span>
      <div>
        <div className="text-sm font-semibold mb-1" style={{ color }}>{title}</div>
        <div className="text-slate-400 text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

function Section({ id, icon, title, color, children, open, onToggle }) {
  return (
    <div
      id={id}
      className="bg-[#0b0d1a] border rounded-2xl overflow-hidden transition-colors"
      style={{ borderColor: open ? color + '60' : 'rgba(255,255,255,0.07)' }}
    >
      <button
        className="w-full flex items-center gap-4 px-6 py-4 text-left hover:bg-white/2 transition-colors"
        onClick={onToggle}
      >
        <span className="text-2xl">{icon}</span>
        <div className="flex-1">
          <div className="text-white font-bold text-base">{title}</div>
        </div>
        <span className="text-slate-500 text-xl font-light">{open ? '−' : '+'}</span>
      </button>
      {open && <div className="px-6 pb-6 space-y-4 border-t border-white/5 pt-4">{children}</div>}
    </div>
  );
}

// ─── TOC ────────────────────────────────────────────────────────────────────

const TOC = [
  { id: 's-package', icon: '📦', label: 'Packages' },
  { id: 's-import',  icon: '📥', label: 'Imports' },
  { id: 's-main',    icon: '🚀', label: 'main()' },
  { id: 's-vars',    icon: '📝', label: 'Variables' },
  { id: 's-types',   icon: '🔢', label: 'Types' },
  { id: 's-ptrs',    icon: '🎯', label: 'Pointers' },
  { id: 's-funcs',   icon: '⚙️',  label: 'Functions' },
  { id: 's-goroutines', icon: '🔀', label: 'Goroutines' },
  { id: 's-misc',    icon: '🔍', label: 'Misc — w & r' },
];

// ─── Main component ──────────────────────────────────────────────────────────

export default function GoFundamentals() {
  const [open, setOpen] = useState({ 's-package': true });
  const toggle = (id) => setOpen((p) => ({ ...p, [id]: !p[id] }));

  return (
    <div className="space-y-6 max-w-3xl">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <span>🐹</span> Go Fundamentals
        </h1>
        <p className="text-slate-400 mt-2 leading-relaxed">
          An interactive guide to Go basics — written specifically around the code in{' '}
          <span className="font-mono text-green-400">go-producer/main.go</span>. Expand each
          section, read the examples, then test yourself with quick checks.
        </p>
      </div>

      {/* Table of contents */}
      <div className="bg-[#0b0d1a] border border-white/8 rounded-xl p-4">
        <div className="text-slate-500 text-xs font-mono uppercase tracking-widest mb-3">Contents</div>
        <div className="flex flex-wrap gap-2">
          {TOC.map(({ id, icon, label }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => { e.preventDefault(); setOpen((p) => ({ ...p, [id]: true })); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); }}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white/5 text-slate-400 border border-white/8 hover:text-white hover:border-white/20 transition-colors"
            >
              <span>{icon}</span>{label}
            </a>
          ))}
        </div>
      </div>

      {/* ── 1. Packages ── */}
      <Section id="s-package" icon="📦" title="Package Declaration" color="#00f0ff" open={open['s-package']} onToggle={() => toggle('s-package')}>
        <p className="text-slate-400 text-sm leading-relaxed">
          Every Go <em>source file</em> starts with a <code className="text-cyan-300">package</code> declaration.
          A package is simply a named collection of Go files in the same directory — similar to a namespace or module in other languages.
        </p>
        <Code>{`package main   // ← this file belongs to the "main" package`}</Code>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="bg-white/3 border border-white/8 rounded-xl p-3">
            <div className="text-cyan-300 font-mono font-semibold mb-1">package main</div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Special name that tells the Go compiler: "build an executable binary here".
              Must contain a <span className="text-white font-mono">func main()</span>.
            </p>
          </div>
          <div className="bg-white/3 border border-white/8 rounded-xl p-3">
            <div className="text-green-300 font-mono font-semibold mb-1">package kafka</div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Any other name creates a reusable <em>library package</em>.
              Cannot have a <span className="text-white font-mono">func main()</span>.
            </p>
          </div>
        </div>

        <Callout icon="📐" color="#00f0ff" title="Naming convention">
          Package names are always <strong>lowercase, single words</strong>, matching the directory name.
          If the directory is <code>go-producer</code> the convention is still <code>package main</code> because it's an executable.
          Library directories like <code>kafka-go</code> expose <code>package kafka</code>.
        </Callout>

        <Quiz
          question="Which package name makes the Go compiler produce a runnable binary?"
          choices={['package app', 'package binary', 'package main', 'package run']}
          answer={2}
          explanation="Only 'package main' is treated as an executable entry point. All others are library packages."
        />
      </Section>

      {/* ── 2. Imports ── */}
      <Section id="s-import" icon="📥" title="Import Packages" color="#ffb800" open={open['s-import']} onToggle={() => toggle('s-import')}>
        <p className="text-slate-400 text-sm leading-relaxed">
          <code className="text-yellow-300">import</code> brings other packages into scope.
          Go uses the <em>import path</em> (a slash-separated string) to find packages — standard library packages use short paths; third-party packages use full module paths.
        </p>

        <Code>{`import (
    "context"          // std lib — cancellation, timeouts
    "encoding/json"    // std lib — JSON encode/decode
    "fmt"              // std lib — formatted I/O (Printf, Sprintf)
    "log"              // std lib — structured logging
    "net/http"         // std lib — HTTP server and client
    "os"               // std lib — OS env vars, file I/O
    "strings"          // std lib — string manipulation
    "sync/atomic"      // std lib — lock-free integer ops
    "time"             // std lib — time.Now(), time.Duration

    "github.com/segmentio/kafka-go"   // 3rd-party Kafka client
)`}</Code>

        <div className="space-y-2 text-sm text-slate-400">
          <p>
            <Tag color="#ffb800">Grouped import</Tag> All imports are placed together in one <code className="text-slate-200">import ()</code> block — <em>gofmt</em> (the official formatter) will enforce this automatically.
          </p>
          <p>
            <Tag color="#00f0ff">Local name</Tag> You refer to a package by its <strong>last segment</strong> of the path unless aliased.
            <code className="text-slate-200 ml-1">encoding/json</code> → <code className="text-green-300">json.NewDecoder(…)</code>
          </p>
          <p>
            <Tag color="#ff2d6b">Unused import = compile error</Tag> Go refuses to compile if you import a package but never use it — this keeps dependencies intentional.
          </p>
        </div>

        <Code>{`// Alias example — rename the package locally
import kafka "github.com/segmentio/kafka-go"

// Blank import — run init() side-effects only, never reference directly
import _ "github.com/lib/pq"   // registers PostgreSQL driver`}</Code>

        <Quiz
          question="You import 'fmt' but never call any fmt.* function. What happens?"
          choices={[
            'The program compiles fine, the import is just ignored',
            'A warning is printed at runtime',
            'The compiler refuses to build — unused import is an error',
            'The binary is larger but still works',
          ]}
          answer={2}
          explanation="Go treats unused imports as compile-time errors. This is intentional: it prevents dependency bloat and keeps codebases clean."
        />
      </Section>

      {/* ── 3. main() ── */}
      <Section id="s-main" icon="🚀" title="Where a Program Starts — func main()" color="#a855f7" open={open['s-main']} onToggle={() => toggle('s-main')}>
        <p className="text-slate-400 text-sm leading-relaxed">
          The Go runtime calls <code className="text-purple-300">func main()</code> in <code className="text-purple-300">package main</code> as the first user code that runs.
          Before <code>main()</code>, the runtime calls every <code className="text-cyan-300">func init()</code> in dependency order — this is where the producer sets up its Kafka writer.
        </p>

        <Code>{`// init() is called automatically BEFORE main()
// Use it for one-time setup that can't fail silently.
func init() {
    brokers := os.Getenv("KAFKA_BROKERS")
    if brokers == "" {
        brokers = "kafka:9092"
    }
    writer = &kafka.Writer{ Addr: kafka.TCP(brokers), ... }
    log.Printf("Kafka writer ready")
}

// main() — the real entry point
func main() {
    port := os.Getenv("PORT")
    if port == "" { port = "8080" }

    http.HandleFunc("/api/click", corsMiddleware(handleClick))
    log.Printf("Starting on :%s", port)

    // ListenAndServe blocks forever (or until error)
    if err := http.ListenAndServe(":"+port, nil); err != nil {
        log.Fatalf("Server failed: %v", err)
    }
}`}</Code>

        <Callout icon="📋" color="#a855f7" title="Execution order">
          <strong>package-level var</strong> initializers → <strong>init()</strong> functions (all files, in import order) → <strong>main()</strong>
        </Callout>

        <Quiz
          question="Can you have multiple func init() functions in the same file?"
          choices={[
            'No — only one init() is allowed per file',
            'Yes — Go runs all of them in the order they appear',
            'Yes — but only the last one is called',
            'No — you need to name them init1(), init2() etc.',
          ]}
          answer={1}
          explanation="Go allows multiple init() functions in a single file and even across files. They all run before main(), in declaration order within each file."
        />
      </Section>

      {/* ── 4. Variables ── */}
      <Section id="s-vars" icon="📝" title="Variables — var, :=, and Constants" color="#00ff94" open={open['s-vars']} onToggle={() => toggle('s-vars')}>
        <p className="text-slate-400 text-sm leading-relaxed">
          Go has two ways to declare a variable, plus constants. The compiler infers types when it can.
        </p>

        <Code>{`// ── Package-level: must use 'var' keyword ──────────────────────
var totalAccepted int64   // zero value = 0
var writer *kafka.Writer  // zero value = nil (pointer)
var serviceStarted = time.Now()  // type inferred as time.Time

// ── Inside a function: short declaration (:=) ────────────────
func handleClick(w http.ResponseWriter, r *http.Request) {
    var event ClickEvent       // explicit type, zero value
    port := "8080"             // := infers string
    count := 0                 // infers int
    found := true              // infers bool

    // Multiple assignment
    payload, err := json.Marshal(event)
    // payload → []byte, err → error
}

// ── Constants ─────────────────────────────────────────────────
const maxBatch = 500    // untyped integer constant
const MaxRetries int = 3  // typed constant`}</Code>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            { label: 'var x T',    color: '#00f0ff', note: 'Explicit type. Works anywhere (package or function level).' },
            { label: 'x := expr', color: '#00ff94', note: 'Inferred type. Functions only. Must assign a value immediately.' },
            { label: 'const x',   color: '#ffb800', note: 'Immutable. Value known at compile time. No :=.' },
          ].map(({ label, color, note }) => (
            <div key={label} className="bg-white/3 border border-white/8 rounded-xl p-3">
              <div className="font-mono font-bold mb-1" style={{ color }}>{label}</div>
              <p className="text-slate-400 leading-relaxed">{note}</p>
            </div>
          ))}
        </div>

        <Callout icon="0️⃣" color="#00ff94" title="Zero values — no undefined!">
          Every variable in Go is initialised to its <strong>zero value</strong> if you don't provide one.
          <code className="text-slate-200"> int → 0</code>, <code className="text-slate-200">string → ""</code>,{' '}
          <code className="text-slate-200">bool → false</code>, <code className="text-slate-200">pointer → nil</code>.
          This eliminates an entire class of "uninitialised memory" bugs.
        </Callout>

        <Quiz
          question="Which declaration is INVALID at package level (outside any function)?"
          choices={[
            'var count int64',
            'var started = time.Now()',
            'count := 0',
            'var writer *kafka.Writer',
          ]}
          answer={2}
          explanation=":= (short variable declaration) is only allowed inside functions. Package-level variables must use the var keyword."
        />
      </Section>

      {/* ── 5. Types ── */}
      <Section id="s-types" icon="🔢" title="Types — Basics and Structs" color="#ff7c40" open={open['s-types']} onToggle={() => toggle('s-types')}>
        <p className="text-slate-400 text-sm leading-relaxed">
          Go is statically typed — every value has a type known at compile time. The most common built-ins:
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-white/8">
                {['Type', 'Size', 'Zero value', 'Used for'].map((h) => (
                  <th key={h} className="text-left px-3 py-2 text-slate-500 text-xs uppercase tracking-wide font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['int', 'platform (64-bit)', '0', 'general counting (loop index, lengths)'],
                ['int64', '8 bytes', '0', 'atomic counters, timestamps (UnixMilli)'],
                ['float64', '8 bytes', '0.0', 'click X/Y coordinates, ratios'],
                ['string', 'ptr+len', '""', 'text: event_id, page, element'],
                ['bool', '1 byte', 'false', 'flags, conditionals'],
                ['[]byte', 'slice header', 'nil', 'Kafka message Value/Key'],
                ['error', 'interface', 'nil', 'returned errors (nil = success)'],
              ].map(([t, size, z, use], i) => (
                <tr key={t} className={i % 2 === 0 ? 'bg-white/2' : ''}>
                  <td className="px-3 py-2 font-mono text-green-300">{t}</td>
                  <td className="px-3 py-2 text-slate-500 font-mono text-xs">{size}</td>
                  <td className="px-3 py-2 text-slate-500 font-mono text-xs">{z}</td>
                  <td className="px-3 py-2 text-slate-400 text-xs">{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Code>{`// Struct — a named collection of fields (like a class without methods baked in)
type ClickEvent struct {
    EventID   string  \`json:"event_id"\`    // field name, type, struct tag
    SessionID string  \`json:"session_id"\`
    X         float64 \`json:"x"\`
    Y         float64 \`json:"y"\`
    ViewportW int     \`json:"viewport_w"\`  // int — platform width (fine for pixel counts)
    Timestamp int64   \`json:"timestamp"\`   // int64 — Unix milliseconds, needs 64 bits
}

// Why int for ViewportW but int64 for Timestamp?
// int on a 64-bit OS is already 64 bits, but int64 signals intent:
// "this number could exceed 32 bits" (timestamps definitely do).`}</Code>

        {/* ── Struct ── */}
        <div className="bg-[#060810] border border-orange-500/30 rounded-xl p-4">
          <div className="text-orange-300 font-mono font-bold text-sm mb-2">struct — named bundle of fields</div>
          <p className="text-slate-400 text-sm leading-relaxed mb-2">
            A <strong>struct</strong> groups related data under one name — like a row in a database table or a JSON object.
            It is a <em>value type</em>: assigning a struct to a new variable makes a full copy of all its fields.
          </p>
          <Code>{`type ClickEvent struct {
    EventID   string  // field name + type
    X, Y      float64 // two fields sharing one type
    Timestamp int64
}

// Create a struct value (zero-initialised)
var e ClickEvent           // e.EventID == "", e.X == 0.0

// Create with field names (recommended — order-independent)
e2 := ClickEvent{EventID: "abc", X: 450, Y: 320}

// Access fields
fmt.Println(e2.EventID)    // "abc"
e2.Timestamp = 1710000000  // mutate

// Struct tags — metadata read by encoding/json at runtime
type ClickEvent struct {
    EventID string \`json:"event_id"\`  // serialise as "event_id"
}`}</Code>
          <p className="text-slate-400 text-xs mt-2">
            Key rule: if you pass a struct to a function <em>without</em> <code className="text-slate-200">*</code>,
            the function gets its own copy — changes won't affect the original.
            That's why <code className="text-slate-200">validateEvent(e *ClickEvent)</code> uses a pointer.
          </p>
        </div>

        {/* ── Interface ── */}
        <div className="bg-[#060810] border border-cyan-500/30 rounded-xl p-4">
          <div className="text-cyan-300 font-mono font-bold text-sm mb-2">interface — behaviour contract</div>
          <p className="text-slate-400 text-sm leading-relaxed mb-2">
            An <strong>interface</strong> defines a set of method signatures. Any type that implements those methods
            automatically satisfies the interface — no <code className="text-slate-200">implements</code> keyword needed.
            This is called <em>implicit satisfaction</em>.
          </p>
          <Code>{`// An interface is a list of method signatures
type Writer interface {
    Write(p []byte) (n int, err error)
}

// http.ResponseWriter (from standard library) — 3 methods
type ResponseWriter interface {
    Header() http.Header
    Write([]byte) (int, error)
    WriteHeader(statusCode int)
}

// Any concrete type with those 3 methods satisfies ResponseWriter.
// *http.response (private struct) does → so Go passes it as ResponseWriter.

// error is the simplest interface in Go:
type error interface {
    Error() string   // one method — return the error message
}
// nil error means "no error" — the interface value itself is nil.`}</Code>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs">
            {[
              { label: 'struct', color: '#ff7c40', note: 'Concrete data. Value type. Copy on assign. Use * to share/mutate.' },
              { label: 'interface', color: '#00f0ff', note: 'Abstract behaviour. Reference type. Already holds a pointer inside. Never use *interface.' },
            ].map(({ label, color, note }) => (
              <div key={label} className="bg-white/3 border border-white/8 rounded-lg p-3">
                <div className="font-mono font-bold mb-1" style={{ color }}>{label}</div>
                <p className="text-slate-400 leading-relaxed">{note}</p>
              </div>
            ))}
          </div>
        </div>

        <Callout icon="🔢" color="#ff7c40" title="Why int vs int64?">
          <code>int</code> is fine for counts, indexes, and sizes that will never exceed ~2 billion on 32-bit or ~9 quintillion on 64-bit.
          <code> int64</code> is explicit about needing 64 bits — timestamps in milliseconds since epoch are already ~1.7 trillion, far beyond int32.
          The atomic package (<code>atomic.AddInt64</code>) also requires explicit <code>int64</code>.
        </Callout>

        <Quiz
          question="A Unix timestamp in milliseconds is around 1,710,000,000,000. Which type can store it safely?"
          choices={['int8', 'int16', 'int32', 'int64']}
          answer={3}
          explanation="int32 tops out at ~2.1 billion. A millisecond timestamp is already 1.7 trillion — you need int64 which holds up to ~9.2 × 10^18."
        />
      </Section>

      {/* ── 6. Pointers ── */}
      <Section id="s-ptrs" icon="🎯" title="Pointers — What, Why, and When" color="#7b61ff" open={open['s-ptrs']} onToggle={() => toggle('s-ptrs')}>
        <p className="text-slate-400 text-sm leading-relaxed">
          A pointer holds the <strong>memory address</strong> of a value instead of the value itself.
          Think of a house address vs. a physical copy of the house.
        </p>

        <Code>{`// Declaring a pointer
var p *int       // pointer to int; zero value = nil
n := 42
p = &n           // & gives the ADDRESS of n
fmt.Println(*p)  // * dereferences — reads the value → 42
*p = 99          // modify n through the pointer
fmt.Println(n)   // → 99`}</Code>

        <div className="relative bg-[#060810] border border-white/8 rounded-xl p-4 my-2 overflow-x-auto">
          <svg viewBox="0 0 480 90" className="w-full min-w-[320px]" aria-label="Pointer memory model">
            <text x="10" y="20" fill="#94a3b8" fontSize="10" fontFamily="monospace">Stack memory</text>
            {/* variable n */}
            <rect x="10" y="28" width="80" height="40" rx="6" fill="#7b61ff18" stroke="#7b61ff" strokeWidth="1.5"/>
            <text x="50" y="44" textAnchor="middle" fill="#7b61ff" fontSize="10" fontFamily="monospace">n</text>
            <text x="50" y="60" textAnchor="middle" fill="white" fontSize="13" fontFamily="monospace">42</text>
            {/* addr box */}
            <text x="10" y="78" fill="#475569" fontSize="8" fontFamily="monospace">addr: 0xc000014080</text>
            {/* pointer p */}
            <rect x="150" y="28" width="120" height="40" rx="6" fill="#ff2d6b18" stroke="#ff2d6b" strokeWidth="1.5"/>
            <text x="210" y="44" textAnchor="middle" fill="#ff2d6b" fontSize="10" fontFamily="monospace">p (*int)</text>
            <text x="210" y="60" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">0xc000014080</text>
            {/* arrow */}
            <line x1="270" y1="48" x2="92" y2="48" stroke="#ff2d6b" strokeWidth="1.5" markerEnd="url(#parr)"/>
            <defs>
              <marker id="parr" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#ff2d6b"/>
              </marker>
            </defs>
            <text x="175" y="40" fill="#ff2d6b" fontSize="9" fontFamily="monospace">points to</text>
            {/* &n label */}
            <text x="310" y="35" fill="#94a3b8" fontSize="9" fontFamily="monospace">p = &amp;n  (take address)</text>
            <text x="310" y="50" fill="#94a3b8" fontSize="9" fontFamily="monospace">*p = 99  (dereference)</text>
          </svg>
        </div>

        <p className="text-slate-400 text-sm leading-relaxed">
          The producer uses pointers in three ways:
        </p>

        <Code>{`// 1. Pointer receiver — method modifies the struct in-place
func validateEvent(e *ClickEvent) string { ... }
// Called as: validateEvent(&event)   NOT validateEvent(event)
// Avoids copying the whole struct (saves memory + allows mutation)

// 2. Pointer to writer (global shared resource)
var writer *kafka.Writer    // nil until init() assigns it
writer = &kafka.Writer{...} // & creates a pointer to a new Writer

// 3. *http.Request (explained in detail in the Misc section)
func handleClick(w http.ResponseWriter, r *http.Request) { ... }`}</Code>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            { icon: '✅', title: 'Use a pointer when…', color: '#00ff94', items: ['The value is large (struct) — avoid copying', 'The function needs to modify the original', 'The value may be nil (optional/absence)', 'Shared state across goroutines'] },
            { icon: '❌', title: 'Avoid a pointer when…', color: '#ff2d6b', items: ['The value is a small primitive (int, bool)', 'It\'s a local read-only calculation', 'The type is already a reference (slice, map, channel, interface)'] },
          ].map(({ icon, title, color, items }) => (
            <div key={title} className="bg-white/3 border border-white/8 rounded-xl p-3">
              <div className="font-semibold mb-2 text-sm" style={{ color }}>{icon} {title}</div>
              <ul className="space-y-1">
                {items.map((it) => <li key={it} className="text-slate-400 leading-relaxed">• {it}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <Quiz
          question="validateEvent takes *ClickEvent instead of ClickEvent. What is the main reason?"
          choices={[
            'Pointers are required for all struct parameters in Go',
            'To avoid copying the struct and allow the function to read its fields via a single memory reference',
            'Because ClickEvent contains a pointer field so it cannot be copied',
            'To allow the function to return the struct without extra allocation',
          ]}
          answer={1}
          explanation="Passing a pointer avoids copying the entire ClickEvent struct on every call. It also allows the function to modify the original (though validateEvent only reads here). Large structs should almost always be passed by pointer."
        />
      </Section>

      {/* ── 7. Functions ── */}
      <Section id="s-funcs" icon="⚙️" title="Functions — Declaration and Types" color="#00ff94" open={open['s-funcs']} onToggle={() => toggle('s-funcs')}>
        <p className="text-slate-400 text-sm leading-relaxed">
          Functions are first-class values in Go — you can store them in variables, pass them as arguments, and return them from other functions.
        </p>

        <Code>{`// Basic form:  func name(params) returnType { body }
func handleHealth(w http.ResponseWriter, r *http.Request) {
    // no return type = returns nothing (void)
}

// Single return value
func validateEvent(e *ClickEvent) string {
    if e.EventID == "" { return "event_id is required" }
    return ""
}

// Multiple return values — Go's idiomatic error handling
func decodeBody(r *http.Request) (ClickEvent, error) {
    var event ClickEvent
    err := json.NewDecoder(r.Body).Decode(&event)
    return event, err   // caller checks err != nil
}

// Named return values (optional, but self-documenting)
func stats() (accepted int64, rejected int64) {
    accepted = atomic.LoadInt64(&totalAccepted)
    rejected = atomic.LoadInt64(&totalRejected)
    return  // "naked return" — returns named values
}`}</Code>

        <Code>{`// ── Functions as values (higher-order functions) ─────────────
//
// corsMiddleware takes a handler and returns a NEW handler.
// This is the "middleware" or "decorator" pattern in Go.

func corsMiddleware(next http.HandlerFunc) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Access-Control-Allow-Origin", "*")
        // ... set more headers ...
        next(w, r)   // call the wrapped handler
    }
}

// Usage:
http.HandleFunc("/api/click", corsMiddleware(handleClick))
//                             ^^^^^^^^^^^^^^^^^^^^^^^^^
//  corsMiddleware(handleClick) returns a new HandlerFunc
//  that sets CORS headers, then calls handleClick.`}</Code>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            { label: 'func f() {}',            color: '#00ff94', note: 'No params, no return.' },
            { label: 'func f() error {}',       color: '#00ff94', note: 'Returns one value.' },
            { label: 'func f() (T, error) {}', color: '#ffb800', note: 'Multiple returns — idiomatic.' },
            { label: 'func(w, r) http.HandlerFunc', color: '#00f0ff', note: 'Function TYPE — value that behaves like a function.' },
          ].map(({ label, color, note }) => (
            <div key={label} className="bg-white/3 border border-white/8 rounded-xl p-3">
              <div className="font-mono font-bold mb-1 text-[11px]" style={{ color }}>{label}</div>
              <p className="text-slate-400 leading-relaxed">{note}</p>
            </div>
          ))}
        </div>

        <Callout icon="💡" color="#00ff94" title="http.HandlerFunc is a type">
          <code>http.HandlerFunc</code> is defined as{' '}
          <code>type HandlerFunc func(ResponseWriter, *Request)</code>.
          It's a function type — any function with that exact signature automatically satisfies it.
          That's why you can pass <code>handleClick</code> directly without wrapping it.
        </Callout>

        <Quiz
          question="What does corsMiddleware(handleClick) return?"
          choices={[
            'It calls handleClick immediately and returns its result',
            'It returns a new function that sets CORS headers then calls handleClick',
            'It modifies handleClick in place to add CORS headers',
            'It returns a bool indicating whether CORS is enabled',
          ]}
          answer={1}
          explanation="corsMiddleware is a closure factory. It captures 'next' (handleClick) and returns a brand-new HandlerFunc. The new function runs for every request, adds CORS headers, then delegates to the original handler."
        />
      </Section>

      {/* ── 8. Goroutines ── */}
      <Section id="s-goroutines" icon="🔀" title="Goroutines & Channels — Concurrency the Go Way" color="#00f0ff" open={open['s-goroutines']} onToggle={() => toggle('s-goroutines')}>
        <p className="text-slate-400 text-sm leading-relaxed">
          A <strong>goroutine</strong> is a lightweight, independently running function managed by the Go runtime.
          It costs only ~2 KB of stack (vs ~1 MB for an OS thread) — you can run hundreds of thousands concurrently.
          Start one with the <code className="text-cyan-300">go</code> keyword.
        </p>

        <Code>{`// Without goroutine — runs sequentially, blocks until done
fetchData()
processData()

// With goroutine — runs fetchData concurrently, continues immediately
go fetchData()
processData()   // both run at the same time`}</Code>

        <Callout icon="⚡" color="#00f0ff" title="Used heavily in this project">
          The stream processor spawns a goroutine for the window ticker, one per Kafka consumer, and three goroutines
          in the WS Bridge (one per analytics topic). All run concurrently inside a single binary.
        </Callout>

        {/* Visual: goroutines vs threads */}
        <div className="bg-[#060810] border border-white/8 rounded-xl p-4 overflow-x-auto">
          <svg viewBox="0 0 560 130" className="w-full min-w-[400px]" aria-label="Goroutine vs OS thread diagram">
            <text x="10" y="18" fill="#94a3b8" fontSize="10" fontFamily="monospace">OS Threads (expensive)</text>
            {[0,1,2].map(i => (
              <g key={i}>
                <rect x={10 + i*90} y={25} width={75} height={35} rx="6" fill="#ff2d6b18" stroke="#ff2d6b" strokeWidth="1.2"/>
                <text x={47 + i*90} y={46} textAnchor="middle" fill="#ff2d6b" fontSize="9" fontFamily="monospace">Thread {i+1}</text>
                <text x={47 + i*90} y={56} textAnchor="middle" fill="#475569" fontSize="8" fontFamily="monospace">~1 MB stack</text>
              </g>
            ))}
            <text x="295" y="18" fill="#94a3b8" fontSize="10" fontFamily="monospace">Goroutines (cheap)</text>
            {[0,1,2,3,4,5,6,7].map(i => (
              <g key={i}>
                <rect x={295 + (i%4)*62} y={i < 4 ? 25 : 68} width={52} height={28} rx="5" fill="#00f0ff18" stroke="#00f0ff" strokeWidth="1"/>
                <text x={321 + (i%4)*62} y={i < 4 ? 37 : 80} textAnchor="middle" fill="#00f0ff" fontSize="8" fontFamily="monospace">g{i+1}</text>
                <text x={321 + (i%4)*62} y={i < 4 ? 47 : 90} textAnchor="middle" fill="#475569" fontSize="7" fontFamily="monospace">~2 KB</text>
              </g>
            ))}
            <text x="10" y="120" fill="#475569" fontSize="9" fontFamily="monospace">3 threads ≈ 3 MB overhead</text>
            <text x="295" y="120" fill="#475569" fontSize="9" fontFamily="monospace">8 goroutines ≈ 16 KB overhead</text>
          </svg>
        </div>

        <Code>{`// ── go keyword — fire and forget ────────────────────────────
go func() {
    ticker := time.NewTicker(time.Second)
    for range ticker.C {
        FlushAndReset()   // called every 1 second concurrently
    }
}()

// ── Channels — communicate between goroutines safely ─────────
ch := make(chan int)     // unbuffered channel of ints

go func() {
    ch <- 42             // send (blocks until receiver is ready)
}()

value := <-ch            // receive (blocks until sender sends)
fmt.Println(value)       // 42

// ── Buffered channel — send without blocking (up to capacity) ─
bch := make(chan string, 3)  // buffer size 3
bch <- "a"
bch <- "b"
bch <- "c"
// bch <- "d"  ← would block — buffer full`}</Code>

        {/* Sync primitives */}
        <p className="text-slate-400 text-sm leading-relaxed">
          When goroutines share memory (rather than communicate via channels), use{' '}
          <strong>sync primitives</strong> to prevent data races:
        </p>

        <Code>{`// ── sync.Mutex — exclusive lock ────────────────────────────
// Used in the stream processor to protect WindowState
var mu sync.Mutex
var windowState WindowState

func AddClick(event ClickEvent) {
    mu.Lock()               // acquire lock — only one goroutine at a time
    defer mu.Unlock()       // release when function returns (even on panic)
    windowState.clicks++
    windowState.pages[event.Page]++
}

// ── sync/atomic — lock-free integer operations ───────────────
// Used in the producer for totalAccepted, totalRejected etc.
var totalAccepted int64

atomic.AddInt64(&totalAccepted, 1)          // increment safely
count := atomic.LoadInt64(&totalAccepted)   // read safely

// Why atomic instead of mutex for simple counters?
// atomic operations are single CPU instructions — much faster.
// Use mutex when you need to protect a block of code or a struct.`}</Code>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            { icon: '🔀', label: 'go keyword',   color: '#00f0ff', note: 'Launch a concurrent function. Cheap — ~2 KB stack.' },
            { icon: '📬', label: 'channel',       color: '#00ff94', note: 'Safe message-passing between goroutines. Blocks until both sides are ready (unbuffered).' },
            { icon: '🔒', label: 'sync.Mutex',    color: '#ffb800', note: 'Lock a section so only one goroutine runs it at a time. Used when protecting a struct.' },
            { icon: '⚛️',  label: 'sync/atomic',  color: '#7b61ff', note: 'Single-instruction integer ops — no lock needed. Used for simple counters.' },
            { icon: '⏳', label: 'sync.WaitGroup', color: '#ff2d6b', note: 'Wait for a known number of goroutines to finish before continuing.' },
            { icon: '🚦', label: 'select',        color: '#a855f7', note: 'Like switch but for channels — pick whichever channel is ready first.' },
          ].map(({ icon, label, color, note }) => (
            <div key={label} className="bg-white/3 border border-white/8 rounded-xl p-3">
              <div className="font-mono font-bold mb-1 flex items-center gap-1.5" style={{ color }}><span>{icon}</span>{label}</div>
              <p className="text-slate-400 leading-relaxed">{note}</p>
            </div>
          ))}
        </div>

        <Code>{`// ── Real example from the WS Bridge ────────────────────────
// Three goroutines each consume one Kafka topic in parallel.

func (b *Bridge) Start() {
    var wg sync.WaitGroup

    topics := []string{"click-analytics", "click-heatmap", "session-analytics"}
    for _, topic := range topics {
        wg.Add(1)
        go func(t string) {         // capture loop var safely
            defer wg.Done()
            b.consumeTopic(t)       // runs concurrently for each topic
        }(topic)
    }

    wg.Wait()   // block until all three goroutines finish
}`}</Code>

        <Callout icon="🧠" color="#00f0ff" title="Go's concurrency mantra">
          <em>"Do not communicate by sharing memory; instead, share memory by communicating."</em><br/>
          Prefer channels to pass data between goroutines. Use mutexes only when sharing state is unavoidable (e.g., the window aggregation state must be modified by many goroutines without copying it).
        </Callout>

        <Quiz
          question="The producer uses atomic.AddInt64(&totalAccepted, 1) instead of totalAccepted++. Why?"
          choices={[
            'atomic.AddInt64 is the only way to add to int64 in Go',
            'totalAccepted++ is not valid Go syntax',
            'Multiple goroutines handle requests concurrently — ++ is not atomic and would cause a data race',
            'atomic operations are required for package-level variables',
          ]}
          answer={2}
          explanation="When multiple goroutines call handleClick at the same time, totalAccepted++ is a read-modify-write of 3 CPU instructions — two goroutines can interleave and lose increments. atomic.AddInt64 is a single CPU instruction (LOCK XADD) that cannot be interrupted."
        />
      </Section>

      {/* ── 9. Misc — w vs r ── */}
      <Section id="s-misc" icon="🔍" title="Misc — Why r *http.Request but not *w?" color="#ff2d6b" open={open['s-misc']} onToggle={() => toggle('s-misc')}>
        <p className="text-slate-400 text-sm leading-relaxed">
          You selected this exact line — let's unpack it fully:
        </p>

        <Code>{`func corsMiddleware(next http.HandlerFunc) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        //       ^                     ^
        //       |                     └── pointer to http.Request struct
        //       └── http.ResponseWriter interface (no * needed)
    }
}`}</Code>

        <div className="space-y-4">
          {/* ResponseWriter */}
          <div className="bg-[#060810] border border-cyan-500/30 rounded-xl p-4">
            <div className="text-cyan-300 font-mono font-bold text-sm mb-2">w  http.ResponseWriter</div>
            <p className="text-slate-400 text-sm leading-relaxed mb-2">
              <code className="text-cyan-300">ResponseWriter</code> is an <strong>interface</strong>, not a struct. In Go:
            </p>
            <ul className="space-y-1 text-sm text-slate-400 ml-4">
              <li>• An interface value internally holds a <em>pointer to the concrete implementation</em> + a type descriptor.</li>
              <li>• Writing <code className="text-slate-200">*http.ResponseWriter</code> would give you a "pointer to an interface" — almost always a bug.</li>
              <li>• You already get reference semantics for free — <code className="text-slate-200">w.Header().Set(…)</code> mutates the underlying response.</li>
            </ul>
            <Code>{`// Under the hood (simplified):
type ResponseWriter interface {
    Header() http.Header
    Write([]byte) (int, error)
    WriteHeader(statusCode int)
}
// The runtime passes a *http.response (concrete type) stored inside the interface.
// You never see the pointer — the interface hides it.`}</Code>
          </div>

          {/* Request */}
          <div className="bg-[#060810] border border-pink-500/30 rounded-xl p-4">
            <div className="text-pink-300 font-mono font-bold text-sm mb-2">r  *http.Request</div>
            <p className="text-slate-400 text-sm leading-relaxed mb-2">
              <code className="text-pink-300">Request</code> is a <strong>struct</strong> with ~20 fields including the request body, headers, URL, method, context, and more.
            </p>
            <ul className="space-y-1 text-sm text-slate-400 ml-4">
              <li>• Without <code className="text-slate-200">*</code>, every handler call would copy the entire struct — wasteful.</li>
              <li>• The <strong>Body</strong> field is an <code className="text-slate-200">io.ReadCloser</code> — it maintains read position state. A copy would share (or break) that state.</li>
              <li>• <code className="text-slate-200">r.Body = http.MaxBytesReader(w, r.Body, 64*1024)</code> <em>replaces</em> the Body field — only possible because <code>r</code> is a pointer.</li>
              <li>• <code className="text-slate-200">r.Context()</code> carries cancellation signals — also only meaningful via pointer.</li>
            </ul>
            <Code>{`// These lines in handleClick REQUIRE r to be a pointer:
r.Body = http.MaxBytesReader(w, r.Body, 64*1024) // mutate field
if r.Method != http.MethodPost { ... }           // read field
json.NewDecoder(r.Body).Decode(&event)           // stream body`}</Code>
          </div>
        </div>

        <Callout icon="🧠" color="#ff2d6b" title="Rule of thumb">
          <strong>Interface → no *</strong> (it's already a reference type).<br/>
          <strong>Struct → use *</strong> when the struct is large, has mutable state, or needs to be modified.
        </Callout>

        <Quiz
          question="If you changed 'r *http.Request' to 'r http.Request', what would break?"
          choices={[
            'Nothing — Go copies structs transparently',
            "r.Body would be a copy; reading it in the handler would not advance the original stream, so json.Decode would fail on empty body",
            'The compiler would reject it because http.Request cannot be passed by value',
            'The CORS headers would not be set correctly',
          ]}
          answer={1}
          explanation="http.Request.Body is an io.ReadCloser (a stateful stream). Copying the struct gives you a shallow copy of the interface value, but the underlying reader is shared — and the copy would race with the original. In practice json.Decode would either see an empty stream or behave unpredictably. Go's net/http always passes *Request precisely to avoid this."
        />

        {/* Summary table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-white/8">
                {['Param', 'Kind', 'Pointer?', 'Why'].map((h) => (
                  <th key={h} className="text-left px-3 py-2 text-slate-500 uppercase tracking-wide font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-white/2">
                <td className="px-3 py-2 font-mono text-cyan-300">w</td>
                <td className="px-3 py-2 text-slate-400">Interface</td>
                <td className="px-3 py-2 text-green-400">No (already ref)</td>
                <td className="px-3 py-2 text-slate-400">Interface value holds pointer internally; adding * makes "pointer to interface" which is almost always wrong</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-mono text-pink-300">r</td>
                <td className="px-3 py-2 text-slate-400">Struct (~20 fields)</td>
                <td className="px-3 py-2 text-green-400">Yes (*)</td>
                <td className="px-3 py-2 text-slate-400">Large struct; stateful Body reader; handler mutates fields (MaxBytesReader, Context)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      {/* Footer */}
      <div className="bg-[#0b0d1a] border border-white/8 rounded-2xl p-6 text-center">
        <div className="text-2xl mb-2">🎉</div>
        <div className="text-white font-bold text-lg mb-1">You've covered the essentials!</div>
        <p className="text-slate-400 text-sm max-w-lg mx-auto leading-relaxed">
          Packages, imports, <code className="text-green-300">main()</code>, variables, types (struct &amp; interface), pointers,
          functions, goroutines &amp; channels, and the infamous
          <code className="text-cyan-300"> w</code> vs <code className="text-pink-300">r</code>.
          Next step: explore the <strong>Go Implementation</strong> page to see all these concepts applied in the producer and stream processor.
        </p>
        <div className="flex justify-center gap-3 mt-4">
          <Tag color="#00ff94">Go 1.21</Tag>
          <Tag color="#00f0ff">net/http</Tag>
          <Tag color="#ffb800">kafka-go</Tag>
          <Tag color="#7b61ff">sync/atomic</Tag>
        </div>
      </div>
    </div>
  );
}

import{r as f,j as e}from"./index-BEsmIVv-.js";function i({children:n,lang:o="go"}){const[r,t]=f.useState(!1),s=()=>{var a;(a=navigator.clipboard)==null||a.writeText(n),t(!0),setTimeout(()=>t(!1),1500)};return e.jsxs("div",{className:"relative group my-3",children:[e.jsx("pre",{className:"bg-[#060810] border border-white/8 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed font-mono text-green-300 whitespace-pre",children:n}),e.jsx("button",{onClick:s,className:"absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-500 border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10",children:r?"copied!":"copy"})]})}function m({color:n,children:o}){return e.jsx("span",{className:"inline-block text-[11px] px-2 py-0.5 rounded-full font-mono border",style:{color:n,borderColor:n+"50",background:n+"15"},children:o})}function d({question:n,choices:o,answer:r,explanation:t}){const[s,a]=f.useState(null),l=s!==null;return e.jsxs("div",{className:"mt-4 bg-[#060810] border border-white/8 rounded-xl p-4",children:[e.jsx("div",{className:"text-cyan-400 text-[11px] font-mono mb-2 uppercase tracking-widest",children:"Quick check"}),e.jsx("p",{className:"text-slate-300 text-sm mb-3",children:n}),e.jsx("div",{className:"flex flex-col gap-2",children:o.map((c,p)=>{let u="text-left text-sm px-3 py-2 rounded-lg border transition-all ";return l?p===r?u+="border-green-500/60 bg-green-500/10 text-green-300":p===s?u+="border-red-500/60 bg-red-500/10 text-red-300":u+="border-white/5 text-slate-600":u+="border-white/10 text-slate-400 hover:border-cyan-500/40 hover:text-slate-200 cursor-pointer",e.jsx("button",{className:u,onClick:()=>!l&&a(p),children:c},p)})}),l&&e.jsx("p",{className:"mt-3 text-slate-400 text-xs leading-relaxed border-t border-white/5 pt-3",children:t})]})}function x({icon:n,color:o,title:r,children:t}){return e.jsxs("div",{className:"flex gap-3 p-4 rounded-xl border my-4",style:{borderColor:o+"40",background:o+"08"},children:[e.jsx("span",{className:"text-xl flex-shrink-0",children:n}),e.jsxs("div",{children:[e.jsx("div",{className:"text-sm font-semibold mb-1",style:{color:o},children:r}),e.jsx("div",{className:"text-slate-400 text-sm leading-relaxed",children:t})]})]})}function h({id:n,icon:o,title:r,color:t,children:s,open:a,onToggle:l}){return e.jsxs("div",{id:n,className:"bg-[#0b0d1a] border rounded-2xl overflow-hidden transition-colors",style:{borderColor:a?t+"60":"rgba(255,255,255,0.07)"},children:[e.jsxs("button",{className:"w-full flex items-center gap-4 px-6 py-4 text-left hover:bg-white/2 transition-colors",onClick:l,children:[e.jsx("span",{className:"text-2xl",children:o}),e.jsx("div",{className:"flex-1",children:e.jsx("div",{className:"text-white font-bold text-base",children:r})}),e.jsx("span",{className:"text-slate-500 text-xl font-light",children:a?"−":"+"})]}),a&&e.jsx("div",{className:"px-6 pb-6 space-y-4 border-t border-white/5 pt-4",children:s})]})}const g=[{id:"s-package",icon:"📦",label:"Packages"},{id:"s-import",icon:"📥",label:"Imports"},{id:"s-main",icon:"🚀",label:"main()"},{id:"s-vars",icon:"📝",label:"Variables"},{id:"s-types",icon:"🔢",label:"Types"},{id:"s-ptrs",icon:"🎯",label:"Pointers"},{id:"s-funcs",icon:"⚙️",label:"Functions"},{id:"s-goroutines",icon:"🔀",label:"Goroutines"},{id:"s-misc",icon:"🔍",label:"Misc — w & r"}];function b(){const[n,o]=f.useState({"s-package":!0}),r=t=>o(s=>({...s,[t]:!s[t]}));return e.jsxs("div",{className:"space-y-6 max-w-3xl",children:[e.jsxs("div",{children:[e.jsxs("h1",{className:"text-3xl font-bold text-white flex items-center gap-3",children:[e.jsx("span",{children:"🐹"})," Go Fundamentals"]}),e.jsxs("p",{className:"text-slate-400 mt-2 leading-relaxed",children:["An interactive guide to Go basics — written specifically around the code in"," ",e.jsx("span",{className:"font-mono text-green-400",children:"go-producer/main.go"}),". Expand each section, read the examples, then test yourself with quick checks."]})]}),e.jsxs("div",{className:"bg-[#0b0d1a] border border-white/8 rounded-xl p-4",children:[e.jsx("div",{className:"text-slate-500 text-xs font-mono uppercase tracking-widest mb-3",children:"Contents"}),e.jsx("div",{className:"flex flex-wrap gap-2",children:g.map(({id:t,icon:s,label:a})=>e.jsxs("a",{href:`#${t}`,onClick:l=>{var c;l.preventDefault(),o(p=>({...p,[t]:!0})),(c=document.getElementById(t))==null||c.scrollIntoView({behavior:"smooth"})},className:"flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white/5 text-slate-400 border border-white/8 hover:text-white hover:border-white/20 transition-colors",children:[e.jsx("span",{children:s}),a]},t))})]}),e.jsxs(h,{id:"s-package",icon:"📦",title:"Package Declaration",color:"#00f0ff",open:n["s-package"],onToggle:()=>r("s-package"),children:[e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed",children:["Every Go ",e.jsx("em",{children:"source file"})," starts with a ",e.jsx("code",{className:"text-cyan-300",children:"package"})," declaration. A package is simply a named collection of Go files in the same directory — similar to a namespace or module in other languages."]}),e.jsx(i,{children:'package main   // ← this file belongs to the "main" package'}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm",children:[e.jsxs("div",{className:"bg-white/3 border border-white/8 rounded-xl p-3",children:[e.jsx("div",{className:"text-cyan-300 font-mono font-semibold mb-1",children:"package main"}),e.jsxs("p",{className:"text-slate-400 text-xs leading-relaxed",children:['Special name that tells the Go compiler: "build an executable binary here". Must contain a ',e.jsx("span",{className:"text-white font-mono",children:"func main()"}),"."]})]}),e.jsxs("div",{className:"bg-white/3 border border-white/8 rounded-xl p-3",children:[e.jsx("div",{className:"text-green-300 font-mono font-semibold mb-1",children:"package kafka"}),e.jsxs("p",{className:"text-slate-400 text-xs leading-relaxed",children:["Any other name creates a reusable ",e.jsx("em",{children:"library package"}),". Cannot have a ",e.jsx("span",{className:"text-white font-mono",children:"func main()"}),"."]})]})]}),e.jsxs(x,{icon:"📐",color:"#00f0ff",title:"Naming convention",children:["Package names are always ",e.jsx("strong",{children:"lowercase, single words"}),", matching the directory name. If the directory is ",e.jsx("code",{children:"go-producer"})," the convention is still ",e.jsx("code",{children:"package main"})," because it's an executable. Library directories like ",e.jsx("code",{children:"kafka-go"})," expose ",e.jsx("code",{children:"package kafka"}),"."]}),e.jsx(d,{question:"Which package name makes the Go compiler produce a runnable binary?",choices:["package app","package binary","package main","package run"],answer:2,explanation:"Only 'package main' is treated as an executable entry point. All others are library packages."})]}),e.jsxs(h,{id:"s-import",icon:"📥",title:"Import Packages",color:"#ffb800",open:n["s-import"],onToggle:()=>r("s-import"),children:[e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed",children:[e.jsx("code",{className:"text-yellow-300",children:"import"})," brings other packages into scope. Go uses the ",e.jsx("em",{children:"import path"})," (a slash-separated string) to find packages — standard library packages use short paths; third-party packages use full module paths."]}),e.jsx(i,{children:`import (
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
)`}),e.jsxs("div",{className:"space-y-2 text-sm text-slate-400",children:[e.jsxs("p",{children:[e.jsx(m,{color:"#ffb800",children:"Grouped import"})," All imports are placed together in one ",e.jsx("code",{className:"text-slate-200",children:"import ()"})," block — ",e.jsx("em",{children:"gofmt"})," (the official formatter) will enforce this automatically."]}),e.jsxs("p",{children:[e.jsx(m,{color:"#00f0ff",children:"Local name"})," You refer to a package by its ",e.jsx("strong",{children:"last segment"})," of the path unless aliased.",e.jsx("code",{className:"text-slate-200 ml-1",children:"encoding/json"})," → ",e.jsx("code",{className:"text-green-300",children:"json.NewDecoder(…)"})]}),e.jsxs("p",{children:[e.jsx(m,{color:"#ff2d6b",children:"Unused import = compile error"})," Go refuses to compile if you import a package but never use it — this keeps dependencies intentional."]})]}),e.jsx(i,{children:`// Alias example — rename the package locally
import kafka "github.com/segmentio/kafka-go"

// Blank import — run init() side-effects only, never reference directly
import _ "github.com/lib/pq"   // registers PostgreSQL driver`}),e.jsx(d,{question:"You import 'fmt' but never call any fmt.* function. What happens?",choices:["The program compiles fine, the import is just ignored","A warning is printed at runtime","The compiler refuses to build — unused import is an error","The binary is larger but still works"],answer:2,explanation:"Go treats unused imports as compile-time errors. This is intentional: it prevents dependency bloat and keeps codebases clean."})]}),e.jsxs(h,{id:"s-main",icon:"🚀",title:"Where a Program Starts — func main()",color:"#a855f7",open:n["s-main"],onToggle:()=>r("s-main"),children:[e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed",children:["The Go runtime calls ",e.jsx("code",{className:"text-purple-300",children:"func main()"})," in ",e.jsx("code",{className:"text-purple-300",children:"package main"})," as the first user code that runs. Before ",e.jsx("code",{children:"main()"}),", the runtime calls every ",e.jsx("code",{className:"text-cyan-300",children:"func init()"})," in dependency order — this is where the producer sets up its Kafka writer."]}),e.jsx(i,{children:`// init() is called automatically BEFORE main()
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
}`}),e.jsxs(x,{icon:"📋",color:"#a855f7",title:"Execution order",children:[e.jsx("strong",{children:"package-level var"})," initializers → ",e.jsx("strong",{children:"init()"})," functions (all files, in import order) → ",e.jsx("strong",{children:"main()"})]}),e.jsx(d,{question:"Can you have multiple func init() functions in the same file?",choices:["No — only one init() is allowed per file","Yes — Go runs all of them in the order they appear","Yes — but only the last one is called","No — you need to name them init1(), init2() etc."],answer:1,explanation:"Go allows multiple init() functions in a single file and even across files. They all run before main(), in declaration order within each file."})]}),e.jsxs(h,{id:"s-vars",icon:"📝",title:"Variables — var, :=, and Constants",color:"#00ff94",open:n["s-vars"],onToggle:()=>r("s-vars"),children:[e.jsx("p",{className:"text-slate-400 text-sm leading-relaxed",children:"Go has two ways to declare a variable, plus constants. The compiler infers types when it can."}),e.jsx(i,{children:`// ── Package-level: must use 'var' keyword ──────────────────────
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
const MaxRetries int = 3  // typed constant`}),e.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs",children:[{label:"var x T",color:"#00f0ff",note:"Explicit type. Works anywhere (package or function level)."},{label:"x := expr",color:"#00ff94",note:"Inferred type. Functions only. Must assign a value immediately."},{label:"const x",color:"#ffb800",note:"Immutable. Value known at compile time. No :=."}].map(({label:t,color:s,note:a})=>e.jsxs("div",{className:"bg-white/3 border border-white/8 rounded-xl p-3",children:[e.jsx("div",{className:"font-mono font-bold mb-1",style:{color:s},children:t}),e.jsx("p",{className:"text-slate-400 leading-relaxed",children:a})]},t))}),e.jsxs(x,{icon:"0️⃣",color:"#00ff94",title:"Zero values — no undefined!",children:["Every variable in Go is initialised to its ",e.jsx("strong",{children:"zero value"})," if you don't provide one.",e.jsx("code",{className:"text-slate-200",children:" int → 0"}),", ",e.jsx("code",{className:"text-slate-200",children:'string → ""'}),","," ",e.jsx("code",{className:"text-slate-200",children:"bool → false"}),", ",e.jsx("code",{className:"text-slate-200",children:"pointer → nil"}),'. This eliminates an entire class of "uninitialised memory" bugs.']}),e.jsx(d,{question:"Which declaration is INVALID at package level (outside any function)?",choices:["var count int64","var started = time.Now()","count := 0","var writer *kafka.Writer"],answer:2,explanation:":= (short variable declaration) is only allowed inside functions. Package-level variables must use the var keyword."})]}),e.jsxs(h,{id:"s-types",icon:"🔢",title:"Types — Basics and Structs",color:"#ff7c40",open:n["s-types"],onToggle:()=>r("s-types"),children:[e.jsx("p",{className:"text-slate-400 text-sm leading-relaxed",children:"Go is statically typed — every value has a type known at compile time. The most common built-ins:"}),e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"w-full text-sm border-collapse",children:[e.jsx("thead",{children:e.jsx("tr",{className:"border-b border-white/8",children:["Type","Size","Zero value","Used for"].map(t=>e.jsx("th",{className:"text-left px-3 py-2 text-slate-500 text-xs uppercase tracking-wide font-medium",children:t},t))})}),e.jsx("tbody",{children:[["int","platform (64-bit)","0","general counting (loop index, lengths)"],["int64","8 bytes","0","atomic counters, timestamps (UnixMilli)"],["float64","8 bytes","0.0","click X/Y coordinates, ratios"],["string","ptr+len",'""',"text: event_id, page, element"],["bool","1 byte","false","flags, conditionals"],["[]byte","slice header","nil","Kafka message Value/Key"],["error","interface","nil","returned errors (nil = success)"]].map(([t,s,a,l],c)=>e.jsxs("tr",{className:c%2===0?"bg-white/2":"",children:[e.jsx("td",{className:"px-3 py-2 font-mono text-green-300",children:t}),e.jsx("td",{className:"px-3 py-2 text-slate-500 font-mono text-xs",children:s}),e.jsx("td",{className:"px-3 py-2 text-slate-500 font-mono text-xs",children:a}),e.jsx("td",{className:"px-3 py-2 text-slate-400 text-xs",children:l})]},t))})]})}),e.jsx(i,{children:'// Struct — a named collection of fields (like a class without methods baked in)\ntype ClickEvent struct {\n    EventID   string  `json:"event_id"`    // field name, type, struct tag\n    SessionID string  `json:"session_id"`\n    X         float64 `json:"x"`\n    Y         float64 `json:"y"`\n    ViewportW int     `json:"viewport_w"`  // int — platform width (fine for pixel counts)\n    Timestamp int64   `json:"timestamp"`   // int64 — Unix milliseconds, needs 64 bits\n}\n\n// Why int for ViewportW but int64 for Timestamp?\n// int on a 64-bit OS is already 64 bits, but int64 signals intent:\n// "this number could exceed 32 bits" (timestamps definitely do).'}),e.jsxs("div",{className:"bg-[#060810] border border-orange-500/30 rounded-xl p-4",children:[e.jsx("div",{className:"text-orange-300 font-mono font-bold text-sm mb-2",children:"struct — named bundle of fields"}),e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed mb-2",children:["A ",e.jsx("strong",{children:"struct"})," groups related data under one name — like a row in a database table or a JSON object. It is a ",e.jsx("em",{children:"value type"}),": assigning a struct to a new variable makes a full copy of all its fields."]}),e.jsx(i,{children:`type ClickEvent struct {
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
}`}),e.jsxs("p",{className:"text-slate-400 text-xs mt-2",children:["Key rule: if you pass a struct to a function ",e.jsx("em",{children:"without"})," ",e.jsx("code",{className:"text-slate-200",children:"*"}),", the function gets its own copy — changes won't affect the original. That's why ",e.jsx("code",{className:"text-slate-200",children:"validateEvent(e *ClickEvent)"})," uses a pointer."]})]}),e.jsxs("div",{className:"bg-[#060810] border border-cyan-500/30 rounded-xl p-4",children:[e.jsx("div",{className:"text-cyan-300 font-mono font-bold text-sm mb-2",children:"interface — behaviour contract"}),e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed mb-2",children:["An ",e.jsx("strong",{children:"interface"})," defines a set of method signatures. Any type that implements those methods automatically satisfies the interface — no ",e.jsx("code",{className:"text-slate-200",children:"implements"})," keyword needed. This is called ",e.jsx("em",{children:"implicit satisfaction"}),"."]}),e.jsx(i,{children:`// An interface is a list of method signatures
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
// nil error means "no error" — the interface value itself is nil.`}),e.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs",children:[{label:"struct",color:"#ff7c40",note:"Concrete data. Value type. Copy on assign. Use * to share/mutate."},{label:"interface",color:"#00f0ff",note:"Abstract behaviour. Reference type. Already holds a pointer inside. Never use *interface."}].map(({label:t,color:s,note:a})=>e.jsxs("div",{className:"bg-white/3 border border-white/8 rounded-lg p-3",children:[e.jsx("div",{className:"font-mono font-bold mb-1",style:{color:s},children:t}),e.jsx("p",{className:"text-slate-400 leading-relaxed",children:a})]},t))})]}),e.jsxs(x,{icon:"🔢",color:"#ff7c40",title:"Why int vs int64?",children:[e.jsx("code",{children:"int"})," is fine for counts, indexes, and sizes that will never exceed ~2 billion on 32-bit or ~9 quintillion on 64-bit.",e.jsx("code",{children:" int64"})," is explicit about needing 64 bits — timestamps in milliseconds since epoch are already ~1.7 trillion, far beyond int32. The atomic package (",e.jsx("code",{children:"atomic.AddInt64"}),") also requires explicit ",e.jsx("code",{children:"int64"}),"."]}),e.jsx(d,{question:"A Unix timestamp in milliseconds is around 1,710,000,000,000. Which type can store it safely?",choices:["int8","int16","int32","int64"],answer:3,explanation:"int32 tops out at ~2.1 billion. A millisecond timestamp is already 1.7 trillion — you need int64 which holds up to ~9.2 × 10^18."})]}),e.jsxs(h,{id:"s-ptrs",icon:"🎯",title:"Pointers — What, Why, and When",color:"#7b61ff",open:n["s-ptrs"],onToggle:()=>r("s-ptrs"),children:[e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed",children:["A pointer holds the ",e.jsx("strong",{children:"memory address"})," of a value instead of the value itself. Think of a house address vs. a physical copy of the house."]}),e.jsx(i,{children:`// Declaring a pointer
var p *int       // pointer to int; zero value = nil
n := 42
p = &n           // & gives the ADDRESS of n
fmt.Println(*p)  // * dereferences — reads the value → 42
*p = 99          // modify n through the pointer
fmt.Println(n)   // → 99`}),e.jsx("div",{className:"relative bg-[#060810] border border-white/8 rounded-xl p-4 my-2 overflow-x-auto",children:e.jsxs("svg",{viewBox:"0 0 480 90",className:"w-full min-w-[320px]","aria-label":"Pointer memory model",children:[e.jsx("text",{x:"10",y:"20",fill:"#94a3b8",fontSize:"10",fontFamily:"monospace",children:"Stack memory"}),e.jsx("rect",{x:"10",y:"28",width:"80",height:"40",rx:"6",fill:"#7b61ff18",stroke:"#7b61ff",strokeWidth:"1.5"}),e.jsx("text",{x:"50",y:"44",textAnchor:"middle",fill:"#7b61ff",fontSize:"10",fontFamily:"monospace",children:"n"}),e.jsx("text",{x:"50",y:"60",textAnchor:"middle",fill:"white",fontSize:"13",fontFamily:"monospace",children:"42"}),e.jsx("text",{x:"10",y:"78",fill:"#475569",fontSize:"8",fontFamily:"monospace",children:"addr: 0xc000014080"}),e.jsx("rect",{x:"150",y:"28",width:"120",height:"40",rx:"6",fill:"#ff2d6b18",stroke:"#ff2d6b",strokeWidth:"1.5"}),e.jsx("text",{x:"210",y:"44",textAnchor:"middle",fill:"#ff2d6b",fontSize:"10",fontFamily:"monospace",children:"p (*int)"}),e.jsx("text",{x:"210",y:"60",textAnchor:"middle",fill:"#94a3b8",fontSize:"9",fontFamily:"monospace",children:"0xc000014080"}),e.jsx("line",{x1:"270",y1:"48",x2:"92",y2:"48",stroke:"#ff2d6b",strokeWidth:"1.5",markerEnd:"url(#parr)"}),e.jsx("defs",{children:e.jsx("marker",{id:"parr",markerWidth:"7",markerHeight:"7",refX:"5",refY:"3",orient:"auto",children:e.jsx("path",{d:"M0,0 L0,6 L7,3 z",fill:"#ff2d6b"})})}),e.jsx("text",{x:"175",y:"40",fill:"#ff2d6b",fontSize:"9",fontFamily:"monospace",children:"points to"}),e.jsx("text",{x:"310",y:"35",fill:"#94a3b8",fontSize:"9",fontFamily:"monospace",children:"p = &n  (take address)"}),e.jsx("text",{x:"310",y:"50",fill:"#94a3b8",fontSize:"9",fontFamily:"monospace",children:"*p = 99  (dereference)"})]})}),e.jsx("p",{className:"text-slate-400 text-sm leading-relaxed",children:"The producer uses pointers in three ways:"}),e.jsx(i,{children:`// 1. Pointer receiver — method modifies the struct in-place
func validateEvent(e *ClickEvent) string { ... }
// Called as: validateEvent(&event)   NOT validateEvent(event)
// Avoids copying the whole struct (saves memory + allows mutation)

// 2. Pointer to writer (global shared resource)
var writer *kafka.Writer    // nil until init() assigns it
writer = &kafka.Writer{...} // & creates a pointer to a new Writer

// 3. *http.Request (explained in detail in the Misc section)
func handleClick(w http.ResponseWriter, r *http.Request) { ... }`}),e.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs",children:[{icon:"✅",title:"Use a pointer when…",color:"#00ff94",items:["The value is large (struct) — avoid copying","The function needs to modify the original","The value may be nil (optional/absence)","Shared state across goroutines"]},{icon:"❌",title:"Avoid a pointer when…",color:"#ff2d6b",items:["The value is a small primitive (int, bool)","It's a local read-only calculation","The type is already a reference (slice, map, channel, interface)"]}].map(({icon:t,title:s,color:a,items:l})=>e.jsxs("div",{className:"bg-white/3 border border-white/8 rounded-xl p-3",children:[e.jsxs("div",{className:"font-semibold mb-2 text-sm",style:{color:a},children:[t," ",s]}),e.jsx("ul",{className:"space-y-1",children:l.map(c=>e.jsxs("li",{className:"text-slate-400 leading-relaxed",children:["• ",c]},c))})]},s))}),e.jsx(d,{question:"validateEvent takes *ClickEvent instead of ClickEvent. What is the main reason?",choices:["Pointers are required for all struct parameters in Go","To avoid copying the struct and allow the function to read its fields via a single memory reference","Because ClickEvent contains a pointer field so it cannot be copied","To allow the function to return the struct without extra allocation"],answer:1,explanation:"Passing a pointer avoids copying the entire ClickEvent struct on every call. It also allows the function to modify the original (though validateEvent only reads here). Large structs should almost always be passed by pointer."})]}),e.jsxs(h,{id:"s-funcs",icon:"⚙️",title:"Functions — Declaration and Types",color:"#00ff94",open:n["s-funcs"],onToggle:()=>r("s-funcs"),children:[e.jsx("p",{className:"text-slate-400 text-sm leading-relaxed",children:"Functions are first-class values in Go — you can store them in variables, pass them as arguments, and return them from other functions."}),e.jsx(i,{children:`// Basic form:  func name(params) returnType { body }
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
}`}),e.jsx(i,{children:`// ── Functions as values (higher-order functions) ─────────────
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
//  that sets CORS headers, then calls handleClick.`}),e.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs",children:[{label:"func f() {}",color:"#00ff94",note:"No params, no return."},{label:"func f() error {}",color:"#00ff94",note:"Returns one value."},{label:"func f() (T, error) {}",color:"#ffb800",note:"Multiple returns — idiomatic."},{label:"func(w, r) http.HandlerFunc",color:"#00f0ff",note:"Function TYPE — value that behaves like a function."}].map(({label:t,color:s,note:a})=>e.jsxs("div",{className:"bg-white/3 border border-white/8 rounded-xl p-3",children:[e.jsx("div",{className:"font-mono font-bold mb-1 text-[11px]",style:{color:s},children:t}),e.jsx("p",{className:"text-slate-400 leading-relaxed",children:a})]},t))}),e.jsxs(x,{icon:"💡",color:"#00ff94",title:"http.HandlerFunc is a type",children:[e.jsx("code",{children:"http.HandlerFunc"})," is defined as"," ",e.jsx("code",{children:"type HandlerFunc func(ResponseWriter, *Request)"}),". It's a function type — any function with that exact signature automatically satisfies it. That's why you can pass ",e.jsx("code",{children:"handleClick"})," directly without wrapping it."]}),e.jsx(d,{question:"What does corsMiddleware(handleClick) return?",choices:["It calls handleClick immediately and returns its result","It returns a new function that sets CORS headers then calls handleClick","It modifies handleClick in place to add CORS headers","It returns a bool indicating whether CORS is enabled"],answer:1,explanation:"corsMiddleware is a closure factory. It captures 'next' (handleClick) and returns a brand-new HandlerFunc. The new function runs for every request, adds CORS headers, then delegates to the original handler."})]}),e.jsxs(h,{id:"s-goroutines",icon:"🔀",title:"Goroutines & Channels — Concurrency the Go Way",color:"#00f0ff",open:n["s-goroutines"],onToggle:()=>r("s-goroutines"),children:[e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed",children:["A ",e.jsx("strong",{children:"goroutine"})," is a lightweight, independently running function managed by the Go runtime. It costs only ~2 KB of stack (vs ~1 MB for an OS thread) — you can run hundreds of thousands concurrently. Start one with the ",e.jsx("code",{className:"text-cyan-300",children:"go"})," keyword."]}),e.jsx(i,{children:`// Without goroutine — runs sequentially, blocks until done
fetchData()
processData()

// With goroutine — runs fetchData concurrently, continues immediately
go fetchData()
processData()   // both run at the same time`}),e.jsx(x,{icon:"⚡",color:"#00f0ff",title:"Used heavily in this project",children:"The stream processor spawns a goroutine for the window ticker, one per Kafka consumer, and three goroutines in the WS Bridge (one per analytics topic). All run concurrently inside a single binary."}),e.jsx("div",{className:"bg-[#060810] border border-white/8 rounded-xl p-4 overflow-x-auto",children:e.jsxs("svg",{viewBox:"0 0 560 130",className:"w-full min-w-[400px]","aria-label":"Goroutine vs OS thread diagram",children:[e.jsx("text",{x:"10",y:"18",fill:"#94a3b8",fontSize:"10",fontFamily:"monospace",children:"OS Threads (expensive)"}),[0,1,2].map(t=>e.jsxs("g",{children:[e.jsx("rect",{x:10+t*90,y:25,width:75,height:35,rx:"6",fill:"#ff2d6b18",stroke:"#ff2d6b",strokeWidth:"1.2"}),e.jsxs("text",{x:47+t*90,y:46,textAnchor:"middle",fill:"#ff2d6b",fontSize:"9",fontFamily:"monospace",children:["Thread ",t+1]}),e.jsx("text",{x:47+t*90,y:56,textAnchor:"middle",fill:"#475569",fontSize:"8",fontFamily:"monospace",children:"~1 MB stack"})]},t)),e.jsx("text",{x:"295",y:"18",fill:"#94a3b8",fontSize:"10",fontFamily:"monospace",children:"Goroutines (cheap)"}),[0,1,2,3,4,5,6,7].map(t=>e.jsxs("g",{children:[e.jsx("rect",{x:295+t%4*62,y:t<4?25:68,width:52,height:28,rx:"5",fill:"#00f0ff18",stroke:"#00f0ff",strokeWidth:"1"}),e.jsxs("text",{x:321+t%4*62,y:t<4?37:80,textAnchor:"middle",fill:"#00f0ff",fontSize:"8",fontFamily:"monospace",children:["g",t+1]}),e.jsx("text",{x:321+t%4*62,y:t<4?47:90,textAnchor:"middle",fill:"#475569",fontSize:"7",fontFamily:"monospace",children:"~2 KB"})]},t)),e.jsx("text",{x:"10",y:"120",fill:"#475569",fontSize:"9",fontFamily:"monospace",children:"3 threads ≈ 3 MB overhead"}),e.jsx("text",{x:"295",y:"120",fill:"#475569",fontSize:"9",fontFamily:"monospace",children:"8 goroutines ≈ 16 KB overhead"})]})}),e.jsx(i,{children:`// ── go keyword — fire and forget ────────────────────────────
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
// bch <- "d"  ← would block — buffer full`}),e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed",children:["When goroutines share memory (rather than communicate via channels), use"," ",e.jsx("strong",{children:"sync primitives"})," to prevent data races:"]}),e.jsx(i,{children:`// ── sync.Mutex — exclusive lock ────────────────────────────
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
// Use mutex when you need to protect a block of code or a struct.`}),e.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs",children:[{icon:"🔀",label:"go keyword",color:"#00f0ff",note:"Launch a concurrent function. Cheap — ~2 KB stack."},{icon:"📬",label:"channel",color:"#00ff94",note:"Safe message-passing between goroutines. Blocks until both sides are ready (unbuffered)."},{icon:"🔒",label:"sync.Mutex",color:"#ffb800",note:"Lock a section so only one goroutine runs it at a time. Used when protecting a struct."},{icon:"⚛️",label:"sync/atomic",color:"#7b61ff",note:"Single-instruction integer ops — no lock needed. Used for simple counters."},{icon:"⏳",label:"sync.WaitGroup",color:"#ff2d6b",note:"Wait for a known number of goroutines to finish before continuing."},{icon:"🚦",label:"select",color:"#a855f7",note:"Like switch but for channels — pick whichever channel is ready first."}].map(({icon:t,label:s,color:a,note:l})=>e.jsxs("div",{className:"bg-white/3 border border-white/8 rounded-xl p-3",children:[e.jsxs("div",{className:"font-mono font-bold mb-1 flex items-center gap-1.5",style:{color:a},children:[e.jsx("span",{children:t}),s]}),e.jsx("p",{className:"text-slate-400 leading-relaxed",children:l})]},s))}),e.jsx(i,{children:`// ── Real example from the WS Bridge ────────────────────────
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
}`}),e.jsxs(x,{icon:"🧠",color:"#00f0ff",title:"Go's concurrency mantra",children:[e.jsx("em",{children:'"Do not communicate by sharing memory; instead, share memory by communicating."'}),e.jsx("br",{}),"Prefer channels to pass data between goroutines. Use mutexes only when sharing state is unavoidable (e.g., the window aggregation state must be modified by many goroutines without copying it)."]}),e.jsx(d,{question:"The producer uses atomic.AddInt64(&totalAccepted, 1) instead of totalAccepted++. Why?",choices:["atomic.AddInt64 is the only way to add to int64 in Go","totalAccepted++ is not valid Go syntax","Multiple goroutines handle requests concurrently — ++ is not atomic and would cause a data race","atomic operations are required for package-level variables"],answer:2,explanation:"When multiple goroutines call handleClick at the same time, totalAccepted++ is a read-modify-write of 3 CPU instructions — two goroutines can interleave and lose increments. atomic.AddInt64 is a single CPU instruction (LOCK XADD) that cannot be interrupted."})]}),e.jsxs(h,{id:"s-misc",icon:"🔍",title:"Misc — Why r *http.Request but not *w?",color:"#ff2d6b",open:n["s-misc"],onToggle:()=>r("s-misc"),children:[e.jsx("p",{className:"text-slate-400 text-sm leading-relaxed",children:"You selected this exact line — let's unpack it fully:"}),e.jsx(i,{children:`func corsMiddleware(next http.HandlerFunc) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        //       ^                     ^
        //       |                     └── pointer to http.Request struct
        //       └── http.ResponseWriter interface (no * needed)
    }
}`}),e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{className:"bg-[#060810] border border-cyan-500/30 rounded-xl p-4",children:[e.jsx("div",{className:"text-cyan-300 font-mono font-bold text-sm mb-2",children:"w  http.ResponseWriter"}),e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed mb-2",children:[e.jsx("code",{className:"text-cyan-300",children:"ResponseWriter"})," is an ",e.jsx("strong",{children:"interface"}),", not a struct. In Go:"]}),e.jsxs("ul",{className:"space-y-1 text-sm text-slate-400 ml-4",children:[e.jsxs("li",{children:["• An interface value internally holds a ",e.jsx("em",{children:"pointer to the concrete implementation"})," + a type descriptor."]}),e.jsxs("li",{children:["• Writing ",e.jsx("code",{className:"text-slate-200",children:"*http.ResponseWriter"}),' would give you a "pointer to an interface" — almost always a bug.']}),e.jsxs("li",{children:["• You already get reference semantics for free — ",e.jsx("code",{className:"text-slate-200",children:"w.Header().Set(…)"})," mutates the underlying response."]})]}),e.jsx(i,{children:`// Under the hood (simplified):
type ResponseWriter interface {
    Header() http.Header
    Write([]byte) (int, error)
    WriteHeader(statusCode int)
}
// The runtime passes a *http.response (concrete type) stored inside the interface.
// You never see the pointer — the interface hides it.`})]}),e.jsxs("div",{className:"bg-[#060810] border border-pink-500/30 rounded-xl p-4",children:[e.jsx("div",{className:"text-pink-300 font-mono font-bold text-sm mb-2",children:"r  *http.Request"}),e.jsxs("p",{className:"text-slate-400 text-sm leading-relaxed mb-2",children:[e.jsx("code",{className:"text-pink-300",children:"Request"})," is a ",e.jsx("strong",{children:"struct"})," with ~20 fields including the request body, headers, URL, method, context, and more."]}),e.jsxs("ul",{className:"space-y-1 text-sm text-slate-400 ml-4",children:[e.jsxs("li",{children:["• Without ",e.jsx("code",{className:"text-slate-200",children:"*"}),", every handler call would copy the entire struct — wasteful."]}),e.jsxs("li",{children:["• The ",e.jsx("strong",{children:"Body"})," field is an ",e.jsx("code",{className:"text-slate-200",children:"io.ReadCloser"})," — it maintains read position state. A copy would share (or break) that state."]}),e.jsxs("li",{children:["• ",e.jsx("code",{className:"text-slate-200",children:"r.Body = http.MaxBytesReader(w, r.Body, 64*1024)"})," ",e.jsx("em",{children:"replaces"})," the Body field — only possible because ",e.jsx("code",{children:"r"})," is a pointer."]}),e.jsxs("li",{children:["• ",e.jsx("code",{className:"text-slate-200",children:"r.Context()"})," carries cancellation signals — also only meaningful via pointer."]})]}),e.jsx(i,{children:`// These lines in handleClick REQUIRE r to be a pointer:
r.Body = http.MaxBytesReader(w, r.Body, 64*1024) // mutate field
if r.Method != http.MethodPost { ... }           // read field
json.NewDecoder(r.Body).Decode(&event)           // stream body`})]})]}),e.jsxs(x,{icon:"🧠",color:"#ff2d6b",title:"Rule of thumb",children:[e.jsx("strong",{children:"Interface → no *"})," (it's already a reference type).",e.jsx("br",{}),e.jsx("strong",{children:"Struct → use *"})," when the struct is large, has mutable state, or needs to be modified."]}),e.jsx(d,{question:"If you changed 'r *http.Request' to 'r http.Request', what would break?",choices:["Nothing — Go copies structs transparently","r.Body would be a copy; reading it in the handler would not advance the original stream, so json.Decode would fail on empty body","The compiler would reject it because http.Request cannot be passed by value","The CORS headers would not be set correctly"],answer:1,explanation:"http.Request.Body is an io.ReadCloser (a stateful stream). Copying the struct gives you a shallow copy of the interface value, but the underlying reader is shared — and the copy would race with the original. In practice json.Decode would either see an empty stream or behave unpredictably. Go's net/http always passes *Request precisely to avoid this."}),e.jsx("div",{className:"overflow-x-auto mt-4",children:e.jsxs("table",{className:"w-full text-xs",children:[e.jsx("thead",{children:e.jsx("tr",{className:"border-b border-white/8",children:["Param","Kind","Pointer?","Why"].map(t=>e.jsx("th",{className:"text-left px-3 py-2 text-slate-500 uppercase tracking-wide font-medium",children:t},t))})}),e.jsxs("tbody",{children:[e.jsxs("tr",{className:"bg-white/2",children:[e.jsx("td",{className:"px-3 py-2 font-mono text-cyan-300",children:"w"}),e.jsx("td",{className:"px-3 py-2 text-slate-400",children:"Interface"}),e.jsx("td",{className:"px-3 py-2 text-green-400",children:"No (already ref)"}),e.jsx("td",{className:"px-3 py-2 text-slate-400",children:'Interface value holds pointer internally; adding * makes "pointer to interface" which is almost always wrong'})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"px-3 py-2 font-mono text-pink-300",children:"r"}),e.jsx("td",{className:"px-3 py-2 text-slate-400",children:"Struct (~20 fields)"}),e.jsx("td",{className:"px-3 py-2 text-green-400",children:"Yes (*)"}),e.jsx("td",{className:"px-3 py-2 text-slate-400",children:"Large struct; stateful Body reader; handler mutates fields (MaxBytesReader, Context)"})]})]})]})})]}),e.jsxs("div",{className:"bg-[#0b0d1a] border border-white/8 rounded-2xl p-6 text-center",children:[e.jsx("div",{className:"text-2xl mb-2",children:"🎉"}),e.jsx("div",{className:"text-white font-bold text-lg mb-1",children:"You've covered the essentials!"}),e.jsxs("p",{className:"text-slate-400 text-sm max-w-lg mx-auto leading-relaxed",children:["Packages, imports, ",e.jsx("code",{className:"text-green-300",children:"main()"}),", variables, types (struct & interface), pointers, functions, goroutines & channels, and the infamous",e.jsx("code",{className:"text-cyan-300",children:" w"})," vs ",e.jsx("code",{className:"text-pink-300",children:"r"}),". Next step: explore the ",e.jsx("strong",{children:"Go Implementation"})," page to see all these concepts applied in the producer and stream processor."]}),e.jsxs("div",{className:"flex justify-center gap-3 mt-4",children:[e.jsx(m,{color:"#00ff94",children:"Go 1.21"}),e.jsx(m,{color:"#00f0ff",children:"net/http"}),e.jsx(m,{color:"#ffb800",children:"kafka-go"}),e.jsx(m,{color:"#7b61ff",children:"sync/atomic"})]})]})]})}export{b as default};

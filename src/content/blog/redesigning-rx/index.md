---
title: Redesigning Rx
publishDate: 2026-09-21
description: 'Notes on the redesign of Rx, a subset of Rust for coursework purposes.'
tags:
  - Compilers
heroImage: { src: './thumbnail.jpg', color: '#aba7dc' }
language: 'English'
project: 'rusty'
---

[The Rx Language Specification](https://acmclasscourse-2025.github.io/rx-compiler-specification/)

Last semester, one coursework of mine required me to write a compiler for a subset of Rust named Rx.

This semester, it fell on us to redesign the language.

Well, strictly speaking I was *not* a TA of the Compiler course. However, I happened to be deeply engaged in compiler design at that moment and [a good friend of mine](https://wanoful.com/) happened to be a TA. Therefore, I had the honor of contributing greatly to the design of the new iteration of Rx. In this blog, I will put forward some discussions we had at the moment, and alternative routes we discussed. If you are a future TA for compiler design reading
this, you may find interest in comparing the Rx we designed and the Rx you know! :)

## The Old Rx

Many changes of this generation of Rx stemmed from the original Rx design. Last year when we were writing the compiler, the spec kept changing. As a result, many of us wrote partial items which stopped existing at some stage of the compiler. This led to confusion and a lot of extra decision issues as to when to drop a feature. More problematically, this meant that the top-down abstraction design kept changing, leading to incoherent design.

Therefore, this year the first promise we made to ourselves was as follows:

> The spec must be thoroughly checked and mostly frozen throughout the course. Subsequent changes should be minimalistic and should never affect the top-level design in any meaningful way.

We also brainstormed a lot of issues that we thought was purely "bad design" in the old spec. Some of the more notable ones are listed below:

1. Many areas were not clearly defined in the spec, and oftentimes corner cases were not handled.
2. There was no golden standard for the spec. Some rust warnings were treated as errors, others were not.
3. Since there was no heap allocation, large stack allocation was a common issue in testcases, leading to slow running time and stack overflow.
4. The main function must be ended in all branches with an ambiguous `exit` function. The return type of `main` was not defined.

To address these issues, we made a major decision:

> Rx should be isomorphic to Rust. This means that every valid Rx program should be a valid Rust program. We simply matters in the form of guarantees to the syntax and semantics of the language. Inability to meet these requirements leads an Undefined Behavior (UB).

Therefore, we eliminated the ambiguity of Rx with the strict specification of Rust. To check whether a program is valid Rx, simply compile it with `rustc` and see if it succeeds.

This, of course, required us to rebuild many parts of the spec. It took us several days (and sleepless nights), but we finally managed to produce our own version of [the Rx spec]((https://acmclasscourse-2025.github.io/rx-compiler-specification/)). Furthermore, we were glad to see that after its initial release, we have so far only needed to make very minor changes to the spec, and all for clarification purposes. The rest remain static since our quiet discussions and debates in the early days of the semester:

## Lifetimes

Lifetimes are a core feature of Rust, and they are also one of the most controversial features. We could not possibly require students to implement lifetime in Rx due to their extreme complexity, and the inability of even the Rust spec to define them clearly.

The old Rx spec ignored lifetimes completely. For instance, use after move was UB. However, the isomorphism requirement of the new language forced us to reconsider this problem. We could not simply remove lifetime annotations from the language, otherwise we could not write complex programs which pass `rustc` compilation. Therefore, we decided to include lifetime annotations in Rx up to AST level. However, we guarantee that lifetime annotations are all correct and do not require students to implement them. And since we provide the G4 grammar for Lexer and Parser, students do not need to worry about the complexity of lifetime annotations.

## Move, Copy and Reference

Move, copy and reference are arguably one of the more distinct features of Rust. Unlike Java or Python, who references almost everything, or Cpp or Haskell who aggressively copies items, Rust uses the more controversial move semantics by default. Due to longstanding programming habits, many students are not familiar with this concept, and we do notice that subsequent languages like Nim copy by default while [guarding move semantics within gates](https://nim-lang.org/docs/destructors.html#move-semantics).

The picture becomes clear when you realize that if use after move is defined as UB due to violation of ownership, then copy behaves the same as move. You can therefore safely assume Copy trait in the language unless explicitly specified with reference (and unless you are concerned with heap allocation side effects). Move semantics can be employed either from the beginning, or as an optimization pass which removes unnecessary copies. These two are equivalent in terms of semantics.

## Deriving Traits

Traits were once part of the old Rx spec, but later on it was removed due to the complexity of implementing them. However we soon found out that removing all traits led to a major inconvenience:

Note that in our language all structs are copyable by default. However this is not the case in Rust. In Rust, we typically derive the Copy trait or Clone trait (functionally similar to data class in Kotlin). We are faced with three choices:

1. Remove traits and derive and automatically derive all structs as Copy. This is simple, but it is not compatible with Rust.
2. Remove traits and derive and get around this by defining our own copy method and unwrapping all fields in a structure, but this is tedious and rather inefficient (and optimizing it can be hard). Note that this is oftentimes used in Java, where we have to define our own `clone` method for data classes.
3. Remove traits, but allow deriving builtin traits Copy and Clone.

3 seemed hacky, but here's the catch: There are the only builtin traits, and since every use after move is UB, it is fine implementing everything as Copy. If you wish to copy everything and optimize away the extra copies, you are free to do so and it works fine.

Therefore, the new Rx allows deriving Copy and Clone traits for structs. That's it. We do not allow defining new traits, and this simple restriction aligns well with the copy-move semantics of the language.

## Patterns, Tuples and Enums

### Patterns

To those who are not familiar with the concept of pattern matching: It is a widely used feature in Rust, derived from functional programming languages. 

The rust definition of a let statement is as follows (simplified here for clarity):

```bnf
LetStatement ::= "let" PatternNoTopAlt [":" Type] ["=" Expression] ";"
```

When you write:

```rust
let a = 1;
```

`a` is actually a pattern which binds the value `1` to the variable `a`. Therefore you can write:

```rust
let (a, _) = (1, 2);
```

Or:

```rust
let Some(a) = Some(1);
```

However, the vast majority of cases do not require pattern matching, and we do not want to make the language unnecessarily complex. Therefore, we decided to substitute patterns with identifiers in the new Rx. This is purely a design choice, but we advise caution in reverting it any time in the future, since it adds lots of complexity to the language without a clear benefit.

### Tuples

A very interesting corner case of tuples is as follows:

```rust
fn main() {
  let _: ()         = ();
  let _: i32        = (1);
  let _: (i32,)     = (1,);
  let _: (i32, i32) = (1, 2);
  let _: (i32, i32) = (1, 2,);
}
```

Turns out that in Rust, Unit `()` is the same as a tuple of length 0.

Tuples are useful as shorthands, but without patterns, the use case of tuples becomes rather limited. To make things easy, we removed tuples from the new Rx.

### Enums

Rust has a very powerful enum system, one that deeply integrates with pattern matching. One can write:

```rust
enum Option<T> {
  Some(T),
  None,
}
```

And to use it:

```rust
let x: Option<i32> = Some(1);
match x {
  Some(v) => println!("Value: {}", v),
  None => println!("No value"),
}
```

It works well, but without pattern matching, the enum system becomes limited to C-style ones. This year, we decided to drop this feature from Rx, since we can think of no interesting way to use it and require optimization, apart from perhaps jump tables.

## The Type System

> **Quick tip**: To print out types in Rust, use this utility function:
> ```rust
> fn print_type_of<T>(_: &T) {
>     println!("{}", std::any::type_name::<T>());
> }

Rust has a very rich and complex type system, but the extremely complex nature of it has led to a lot of heated discussion over what should be made UB and what should be allowed.

### Type Annotations?

First question: Should typing be annotated always? On the surface, it seemed that explicit type annotation was always a good idea because it provided the compiler with additional information. This is true, if we had all the typing system in Rust explicitly defined.

Last year when dealing with this, we noticed that some deprived syntax like the Never type which can arise but not correctly annotated:

```rust
let a: ! = return 0;
```

| Side note here. The Never type was finally stabilized in Rust 1.100 (November 12, 2026), after nearly a decade of design and debate!

Additionally we found out that type inference is always needed, regardless of whether we require explicit type annotations. After deliberation, we decided to allow skipping type annotations in Rx. This makes the code much more concise and readable, and it is also a good exercise.

However, we acknowledge that Rust has a very complex type system, and inference at some times is best-effort. Therefore we propose a unified and concise rule set guarding the type system of Rx, which is as follows:

### Deep Dive into Type Coercion

Consider:

```rust
let a = [&mut [&1], &mut [& 1u32]];
```

What type is `a`? The answer is `[&[&u32; 1]; 2]`. Here, the resulting type is not any of the two types, but rather a common supertype of the two types. Here's a more devious example:

```rust
let a = [&mut &mut 1, & & 1];
```

What type is `a`? The answer is that this throws a compile error:

```plaintext
expected mutable reference `&mut &mut {integer}`
           found reference `&&{integer}`

```

However, this does succeed:

```rust
let a = [&mut &mut 1, & 1]; // type of a: [&i32; 2]
```

Now this is extremely interesting. Why can't the `a` infer to `[&&i32; 2]` in the previous case? The answer lies in the coercion rules underlying the Rust compiler.

Rust uses a system called Least upper bound coercions to determine the type on:

- The result branches of an if with else.
- The elements of an array literal.
- The values of all break expressions targeting the same loop.

The resulting type is a least upper bound of all the types concerned and may not be one of them. Specifically in the former case:

- Mutability weakening: `&mut T` $\rightarrow$ `&T`.
- Deref coercion: `&T` or `&mut T` $\rightarrow$ `&U` (when `T: Deref<Target U>`).

The former strips a `mut` while the second one, while the second one strips a layer of reference. Neither case or their combination supports the former case. We can further verify that Rust cannot coerce `&& T` to `&mut T` either, with similar reasoning.

The system becomes more complex when we introduce binary operations, which impose restrictions on the expected type:

```
let a = 1 + 2;
```

What type is `1` here? You may be tempted to say `i32`, but try this:

```
let a = 1 + 2u32;
```

Or:

```
let a: u32 = 1 + 2;
```

The inferred type of `1` becomes `u32`! This is called expected type propagation. The stricter type expectation confines possible types of `1` and does not require you to specify the actual type by hand.

On the other side we have expected type fencing, for instance when we use the `as` operator:

```
let a: i32 = 1 as i32 + 2i32;
```

Here, the outer expectation of `+` is blocked from constraining the inner `1` since `as i32` is an explicit type cast.

Due to the extreme complexity of this system, and the actual limitations of `rustc` itself in implementing the full feature set, we chose a simple but good-enough subset for students to implement. Our design is as follows:

> With an expected type, these same expressions use one-to-one coercions to that fixed target.
>
> For an unknown target, first determine each result’s type independently, using i32 for unsuffixed integers that have no expected integer type. Follow the coercion rules below:
> 1. If `U` can coerce to `T`, keep `T`.
> 2. Otherwise, if `T` can coerce to `U` and every earlier result can be adjusted to `U`, use `U` as the new target and adjust those results too.
> 3. If not, the behavior is undefined (undefined behavior). No search for a third common type is required.

This simplifies matters greatly. It allows us to write concise code like:

```rust
let a: [i32; 2] = [0, 0];
```

Without needing to specify the type of `2` as `usize` nor `0` as `i32`, and we have full compatibility with Rust's coherence rules.

### Any Int

What is the type of `1`? As we have seen in the previous example, the answer depends on the context. On its own `1` is of type `i32`, but it may coerce to `u32` or `usize`. Now consider this from another perspective: What is the type of `2_147_483_648`?

```rust
let _ = 2_147_483_648;    // error: literal out of range for `i32`
let _ = 2_147_483_648u32; // `u32`
let _ = -2_147_483_648;   // `i32`
```
For simplicity, Rx only contains `i32`, `u32`, `isize`, and `usize`. So, in order to avoid confusion, we need to differentiate between a number that can be `AnyInt`, `AnySignedInt`, `AnyUnsignedInt`, and we need to plot the boundary carefully around maximum and minimum values of each type! 🤦

Good news: This is so tricky and error-prone that we decided to remove this from this year's spec. This is why you can find this in the [Undefined Behavior section](https://acmclasscourse-2025.github.io/rx-compiler-specification/undefined-behavior.html#test-guarantees).

## Builtins Without Macros -- `use` to the Rescue

As is known to all, the Rust standard library, like Cpp's, is heavily reliant on macros. However, since macros are definitely **not** part of our Rx requirements (vastly OOD!), we need to find an alternative way to provide the same functionality like printing, reading inputs etc.

Last year, we simply provided a set of builtins like `printInt` etc. However, this does not scale to this year's requirements since it would break rust isomorphism. Therefore, we adopted a trick. In the scaffold we handed out to students, we implemented a `rx` crate which exposes all the builtins we need under `rx::core::*`. Therefore, a simple

```rust
use rx::core::*;
```

At the top of the file does the trick and allows students to use `rustc` to compile the code. As for their own compiler, we assert that every `use` syntax which is **not** `rx::core::*` is Undefined Behavior. This is a simple and elegant solution (or hack, whatever you want to call it) to the problem of providing builtins without macros, while keeping the language isomorphic to Rust.

## Stack and Heap

I mentioned before that everything we wrote in the old-day Rx was stack allocated. This meant that without good optimization, stack overflow was a common issue when we were doing optimization, especially when testcases were full of direct allocations of extremely large arrays.

So this year, we decided to allow heap allocation in Rx. However we ran into a serious issue here:

In traditional Rust, direct Heap allocation is done via unsafe Rust, using the `std::alloc` module. For instance:

```rust
use std::alloc::{alloc, dealloc, handle_alloc_error, Layout};
use std::ptr;

fn main() {
  let layout = Layout::new::<i32>();

  unsafe {
    let ptr = alloc(layout) as *mut i32;
    if ptr.is_null() {
      handle_alloc_error(layout);
    }
    ptr::write(ptr, 42);
    assert_eq!(*ptr, 42);
    ptr::drop_in_place(ptr);
    dealloc(ptr as *mut u8, layout);
  }
}
```

We "new" a new object with on the heap guarded by a layout, and we deallocate it later on so the layout recycles the memory. However, this implementation is pretty tedious and the introduction of `unsafe` is not a good idea. Furthermore since lifetime is not implemented there is no way for the compiler to reason that some memory is no longer needed! We were split into three factions regarding this decision:

1. Use unsafe rust. Perhaps require a GC system to recycle memory.
2. Stick to the old regime of stack allocation. OIers do this all the time XD. Let the optimizer handle the problem of stack overflow.
3. Use templated `Box` and `Vec` to provide heap allocation. Only allow templating in this specific case.

We finally decided to go with the third option. Since in this semester the students already wrote `std::vector` in their Data Structure course, this should not be a major burden. The real concern behind this was that subsequent optimization passes may be split into optimizing the underlying `Vec` and `Box` implementation and the compiler itself, which we felt unwise. The consensus was that we could eliminate the need for such through controlling the testcases we provide, or by providing them with DarkSharpness's `std::vector` implementation (maybe? in the future?).

## Shadowing and Visibility

Shadowing is a common feature in many modern programming languages. Shadowing changes the variable a name refers to, and is a major source of confusion. Consider those various examples in Rust:

```rust
fn main() {
  let x = 5;
  //  x = true;  // error: mismatched types. expected integer, found `bool`
  let x = true;
}
```

Here, the second `let x` shadows the first one. The name binding of `x` is changed to a new variable of type `bool`. This overwrite is scoped:

```rust
fn main() {
  let x = 5;
  {
    let x = true;
    println!("{}", x);  // prints "true"
  }
  println!("{}", x);    // prints "5"
}
```

Constants cannot be shadowed in the same scope, but can be shadowed in a nested scope:

```rust
fn main() {
  const X: i32 = 5;
  // const X: bool = true;  // error: the name `x` is defined multiple times  
  {
    const X: bool = true;   // this however is allowed
    println!("{}", X);      // prints "true"
  }
  println!("{}", X);        // prints "5"
}
```

This rule is the same for functions and structs.

```rust
fn main() {
  fn f() {}
  // fn f() {}  // error: the name `f` is defined multiple times
  {
    fn f() {}   // this however is allowed
    f();        // calls the inner f
  }
  f();          // calls the outer f
}
```

As you can see, shadowing grows complex when items can be created within scopes. The visibility of each item is bounded by its containing scope and all sub-scopes.

To simplify matters, this year we decided to restrict item definition to the top-level scope. This means that complex cross-shadowing issues are eliminated. We also prohibited shadowing of builtin functions.

## An Order Free Language

In rust, item sequence is not an issue (unlike in Cpp, where you must rely on forward declaration):

```rust
fn main() {
  let s = S { x: 1 };
}

struct S {
  x: i32,
}
```

This is extremely convenient for the user but not for the compiler. Forward declaration is to some extent a legacy from single-pass compilation, where the compiler cannot see the entire program at once. However, with multi-pass compilation, the compiler can handle complex visibility rules and shadowing, see [previous post](https://norb.space/blog/writing-a-compiler-for-rust#semantic-analysis-for-modern-languages). Note that by Rust's definition, Item refers to functions, structs and constants, not variables.

This year, for the sake of simplicity, we decided to guarantee that items be defined before they are used. This also applies to constants, eliminating a corner case in the old Rx spec where circular references can occur:

```rust
const A = B + 1;
const B = A;
```

## Constant Propagation

To what extent should we propagate constants? Rust is very aggressive in constant propagation, and will run a complex propagation pass to evaluate constant expressions at compile time. For instance:

```rust
const A: [i32; 2] = [1, 2];
const B: i32 = A[0] + A[1];
```

Even more aggressively, const functions are allowed to be evaluated at compile time:

```rust
const fn fib(n: u32) -> u32 {
  match n {
    0 => 0,
    1 => 1,
    _ => fib(n - 1) + fib(n - 2),
  }
}

const FIB_10: u32 = fib(10);
```

As an academic exercise, requiring a bounded interpreter to evaluate constant expressions is not ideal. Last year, constant propagation was not a required feature. Add this to the fact that rustc sometimes propagates constants into variable definitions:

```rust
const A: i32 = i32::MAX;

fn main() {
    let a = A + 1;  // error: this arithmetic operation will overflow
}
```

Therefore, after heated discussion, we decided to remove all constant propagation from Rx.

## Confusion about Braces

Consider the following corner case:

```rust
{ 1 } - 1;
```

Should this be interpreted as a block expression minus 1, or two separate expressions? In Rust, this depends on the context:

```rust
fn main() {
  let a = { 1 } - 1;  // a = 0

  { 1 } - 1;          // interpreted as two separate expressions
}
```

Here is the simple rule behind this seemly difficult corner case: If an `ExpressionWithBlock` leads a `Statement`, it is non-greedy. Otherwise, it is greedy. This greedy and non-greedy behavior applies to binary operators, `(` and `[`. It does not apply to `.` and `?`.

Now consider the former case: in `LetStatement`, the `ExpressionWithBlock` is not leading, so it is greedy and consumes the `- 1` section. In the latter case, the `ExpressionWithBlock` is leading, so it is non-greedy. This case is more common when `ExpressionWithBlock` is not `BlockExpression`, for instance:

```rust
while a > 0 {
  a -= 1;
  b += a;
} - 1;  // interpreted as two separate expressions
```

However, this is still treated as one expression:

```rust
while a {
  a -= 1;
  b += a;
  if a <= 0 {
    break b;
  }
}.clone();  // interpreted as one expression
```

Another confusion with braces is that Rust uses them to construct structs:

```rust
struct S {
  x: i32,
  y: i32,
}

fn main() {
  let s = S { x: 1, y: 2 };
}
```

This becomes tricky when we mix structs with block expressions:

```rust
if S {} {}
```

In the AST phase, `S` is built as an identifier, and before semantic analysis there is no way to know whether to interpret `S {}` or `S` as the expression. To resolve this issue, we decided to require that `if` conditions be not be enclosed with struct constructors.

## And So On ...

Really, those days we found lots and lots of corner cases of Rust, some of which we consider highly controversial. We explored many of them, and a lot of covering features landed in the Undefined Behavior section.

So, if you are a future TA of Compiler Design, and you are reading this, take a look, and compare it to the Rx you know. The corner cases of a modern programming language are always interesting, strange though many may seem.

Related links:

- [Rx Language Specification](https://acmclasscourse-2025.github.io/rx-compiler-specification/), source code [here](https://github.com/ACMClassCourse-2025/rx-compiler-specification);
- [Rx Compiler Template](https://github.com/ACMClassCourse-2025/rx-compiler);
- [Rx Compiler Testcases](https://github.com/ACMClassCourse-2025/rx-compiler-testcases);
- [Rx Online Judge](https://rxoj.site), source code [here](https://github.com/ACMClassCourse-2025/rx-online-judge).

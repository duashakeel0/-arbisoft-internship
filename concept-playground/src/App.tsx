import { useState } from "react";

// TypeScript Interface
interface User {
  id: number;
  name: string;
}

function UserCard({ name }: Pick<User, "name">) {
  return <h3>{name}</h3>;
}

// Generic Function
function identity<T>(value: T): T {
  return value;
}

// Closures: createCounter() returns functions that keep a private
// reference to `count` from the enclosing scope, so it "remembers" its
// value between calls without exposing it anywhere else.
function createCounter() {
  let count = 0;

  return {
    increment: () => (count += 1),
    value: () => count,
  };
}

const counter = createCounter();

export default function App() {
  // React State Example
  const [count, setCount] = useState(0);
  const [show, setShow] = useState(true);
  const [result, setResult] = useState<string | null>(null);
  const [closureValue, setClosureValue] = useState(counter.value());

  const users: User[] = [
    { id: 1, name: "Ali" },
    { id: 2, name: "Sara" },
    { id: 3, name: "Ahmed" },
  ];

  const callbackExample = () => {
    greet("Intern", () => {
      alert("Callback executed");
    });
  };

  function greet(name: string, callback: () => void) {
    alert(`Hello ${name}`);
    callback();
  }

  const promiseExample = () => {
    Promise.resolve("Promise completed").then(setResult);
  };

  const asyncExample = async () => {
    const result = await Promise.resolve("Async Await completed");

    alert(result);
  };

  const closureExample = () => {
    counter.increment();
    setClosureValue(counter.value());
  };

  return (
    <div className="playground">
      <h1>Concept Playground</h1>

      <h2>State Example</h2>

      <p>Count: {count}</p>

      <button onClick={() => setCount(count + 1)}>Increment</button>

      <hr />

      <h2>Conditional Rendering</h2>

      <button onClick={() => setShow(!show)}>Toggle Details</button>

      {show && <p>Details are visible.</p>}

      <hr />

      <h2>Props + List Rendering</h2>

      {users.map((user) => (
        <UserCard key={user.id} name={user.name} />
      ))}

      <hr />

      <h2>TypeScript Generic</h2>

      <p>identity("Hello Generics") = {identity("Hello Generics")}</p>
      <p>identity(42) = {identity(42)}</p>

      <hr />

      <h2>Closures</h2>

      <p>
        createCounter() remembers its own count between calls: {closureValue}
      </p>

      <button onClick={closureExample}>Increment via closure</button>

      <hr />

      <h2>JavaScript Async Concepts</h2>

      <button onClick={callbackExample}>Callback</button>

      <button onClick={promiseExample}>Promise</button>

      {result && <p>{result}</p>}

      <button onClick={asyncExample}>Async/Await</button>
    </div>
  );
}

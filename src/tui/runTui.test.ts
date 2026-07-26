import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import type { Io } from "./runTui";
import { runTui } from "./runTui";

function createFakeIo(answers: string[]): Io & { writes: string[] } {
  const writes: string[] = [];
  let index = 0;

  return {
    writes,
    write: (message: string) => {
      writes.push(message);
    },
    read: async () => {
      const value = answers[index];
      index += 1;
      if (value === undefined) {
        throw new Error("No more answers");
      }
      return value;
    },
    close: mock.fn(),
  };
}

describe("runTui", () => {
  it("sigue el flujo del mock de UX", async () => {
    const io = createFakeIo([
      "Rodrigo Custodio",
      "12345 5",
      "12345 -5",
      "12345 -5",
      "456 29",
      "bye",
    ]);

    await runTui(io);

    assert.deepEqual(io.writes, [
      "Por favor ingrese su nombre.",
      "Hola Rodrigo Custodio! Que deseas modificar en tu carrito?",
      [
        "Tu carrito es:",
        "  - 12345 con 5 unidades",
        "Que más deseas hacer?",
      ].join("\n"),
      "Tu carrito está vacío, que más deseas hacer?",
      "Oops parece que no tienes el producto 12345 agregado a tu carrito. Que más deseas hacer?",
      [
        "Tu carrito es:",
        "  - 456 con 29 unidades",
        "Que más deseas hacer?",
      ].join("\n"),
      "Adiós fue un gusto atenderte!",
    ]);
  });
});

import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { Cart } from "../services/Cart";
import {
  askName,
  greet,
  renderCart,
  renderEmptyCart,
  renderProductNotFound,
  sayGoodbye,
} from "./messages";
import { parseInput } from "./parseInput";

export type Io = {
  write: (message: string) => void;
  read: (prompt?: string) => Promise<string>;
  close: () => void;
};

export function createReadlineIo(): Io {
  const rl = readline.createInterface({ input, output });

  return {
    write: (message: string) => {
      output.write(`${message}\n`);
    },
    read: async () => rl.question("> "),
    close: () => rl.close(),
  };
}

export async function runTui(io: Io = createReadlineIo()): Promise<void> {
  const cart = new Cart();

  io.write(askName());
  const name = (await io.read()).trim();
  io.write(greet(name));

  while (true) {
    const raw = await io.read();
    const parsed = parseInput(raw);

    if (parsed.type === "bye") {
      io.write(sayGoodbye());
      break;
    }

    if (parsed.type === "invalid") {
      continue;
    }

    const result = cart.apply(parsed.productId, parsed.quantityDelta);

    if (result.status === "not_found") {
      io.write(renderProductNotFound(result.productId));
      continue;
    }

    if (result.status === "empty" || cart.isEmpty()) {
      io.write(renderEmptyCart());
      continue;
    }

    io.write(renderCart(cart.getItems()));
  }

  io.close();
}

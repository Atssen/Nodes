"use server";

import path from "node:path";
import fs from "node:fs/promises";
import { revalidatePath } from "next/cache";

export async function UpdateNote(id : string, value: string, isLabel : boolean) {
    const filePath = path.join(process.cwd(), "src/reactFlowConfigs/nodes.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const nodes = JSON.parse(fileContents);
    const node = nodes.find((n: { id: string }) => n.id === id);

    if (!node) { // Added guard to prevent TypeError if id doesn't match any node
        throw new Error(`Node with id "${id}" not found`);
    }
    if (isLabel) {
        node.data.label = value;
    }
    else {
        node.data.content = value;
    }


    await fs.writeFile(filePath, JSON.stringify(nodes, null, 2), "utf-8");
    revalidatePath("/");
}
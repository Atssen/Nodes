"use server";

import path from "node:path";
import fs from "node:fs/promises";

export async function GetNodeWithId(id : string) {
    const filePath = path.join(process.cwd(), "src/reactFlowConfigs/nodes.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const nodes = JSON.parse(fileContents);
    const node = nodes.find((n: { id: string }) => n.id === id);
    return node;
}
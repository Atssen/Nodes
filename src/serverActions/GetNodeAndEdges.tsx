"use server"

import { PathLike } from "fs";
import { FileHandle } from "fs/promises";
import {readFile} from "node:fs/promises";
import { unstable_noStore as noStore } from "next/cache";

export async function GetNodeAndEdges(nodesConfigLocation: PathLike | FileHandle, edgesConfigLocation: PathLike | FileHandle)
{
    noStore();
    const initialNodes = JSON.parse(await readFile(nodesConfigLocation, "utf-8"));
    const initialEdges = JSON.parse(await readFile(edgesConfigLocation, "utf-8"));



    return { initialNodes, initialEdges };
}
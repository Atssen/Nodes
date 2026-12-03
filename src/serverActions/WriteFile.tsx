'use server';

import { writeFile } from 'node:fs/promises';

export async function WriteFile(filepath: string, nodes: any[]): Promise<void> {
    try {
        const cleanNodes = nodes.map(({ measured,selected, dragging, ...rest }) => rest); //Removes undesired fields
        const jsonString = JSON.stringify(cleanNodes, null, 2);

        await writeFile(filepath, jsonString, 'utf-8');
    } catch (error) {
        console.error('Error writing file:', error);
    }
}
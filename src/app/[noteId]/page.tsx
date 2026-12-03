import { Params } from "next/dist/server/request/params";
import { GetNodeWithId } from "@/serverActions/GetNodeWithId";
import React, {Suspense} from "react";
import {useReactFlow} from "@xyflow/react";
import {NoteLabel} from "@/components/NoteLabel/NoteLabel";
import {NoteContent} from "@/components/NoteContent/NoteContent";

export default function NotePage({ params }: { params: Promise<Params> }) {
    return (
        <div>
            <Suspense fallback={<div>Loading note...</div>}>
                <NoteLoad params={params} />
            </Suspense>
        </div>
    );

    async function NoteLoad({ params }: { params: Promise<Params> }){
        const { noteId } = await params;
        const node = await GetNodeWithId(noteId as string);

        if (!node) {
            return <div>Node not found</div>;
        }

        return (
            <div className={"box-border w-full h-[100vh] pl-[20vw] pr-[20vw] flex flex-col overflow-auto"}>
                <NoteLabel noteId={noteId} label={node.data.label} />
                <NoteContent noteId={noteId} content={node.data.content} />
            </div>
        )
    }
}
"use client"

import React, {useEffect, useState} from "react";
import {useReactFlow} from "@xyflow/react";
import {UpdateNote} from "@/serverActions/UpdateNote";

export function NoteLabel({noteId, label} : {noteId:string, label:string}) {

    const storageKey = `note-label-draft-${noteId}`;

    const sharedStyles = "w-full whitespace-pre-wrap break-words bg-transparent outline-none text-center font-extrabold text-4xl mt-[6vw] mb-[4vw]";

    const [localContent, setLocalContent] = useState<string>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem(storageKey);
            if (saved !== null) return saved;
        }
        return label ?? "";
    });

    const saveContent = async (valueToSave: string) => {
        await UpdateNote(noteId, valueToSave, true);
        localStorage.removeItem(storageKey);
    };

    useEffect(() => {
        if (localContent === (label ?? "")) {
            localStorage.removeItem(storageKey);
            return;
        }

        const timer = setTimeout(() => {
            saveContent(localContent);
        }, 500);

        return () => clearTimeout(timer);
    }, [localContent]);

    const handleChange = (evt: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = evt.target.value;
        setLocalContent(newValue);
        localStorage.setItem(storageKey, newValue);
    };

    return (
        <>
            <input
                className={sharedStyles}
                onChange={handleChange}
                value={localContent}
            />
        </>
    );
}
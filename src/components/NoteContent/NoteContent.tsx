"use client"

import React, {useEffect, useRef, useState} from "react";
import {useReactFlow} from "@xyflow/react";
import {UpdateNote} from "@/serverActions/UpdateNote";

// @ts-expect-error nope
export function NoteContent({noteId, content}) {

    const storageKey = `note-content-draft-${noteId}`;

    const sharedStyles = "w-full whitespace-pre-wrap break-words bg-transparent p-0 m-0 border-none outline-none font-inherit text-inherit leading-inherit";

    const [localContent, setLocalContent] = useState<string>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem(storageKey);
            if (saved !== null) return saved;
            return content ?? "";
        }
    });

    const saveContent = async (valueToSave: string) => {
        await UpdateNote(noteId, valueToSave, false);
        localStorage.removeItem(storageKey);
    };

    useEffect(() => {
        if (localContent === (content ?? "")) {
            localStorage.removeItem(storageKey);
            return;
        }

        const timer = setTimeout(() => {
            saveContent(localContent);
        }, 500);

        return () => clearTimeout(timer);
    }, [localContent]);


    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newValue = e.target.value;
        setLocalContent(newValue);
        localStorage.setItem(storageKey, newValue);
    };

    return (
        <>
            <textarea
                className={`${sharedStyles} field-sizing-content resize-none overflow-hidden shrink-0 block`}
                onChange={handleChange}
                value={localContent}
            />
        </>
    );
}